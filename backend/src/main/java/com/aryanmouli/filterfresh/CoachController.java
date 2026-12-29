package com.aryanmouli.filterfresh;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/**
 * Coach and health endpoints mirroring the app engine.
 * POST /api/coach with {kind, item, items} returns plain-words
 * guidance from the deterministic engine (labelled demo, since the
 * live Gemini route runs through the serverless api/coach.js).
 */
@RestController
public class CoachController {

    public record CoachRequest(String kind, HomeItem item, List<HomeItem> items) {
    }

    public record CoachResponse(String message, List<String> tips, String source) {
    }

    @GetMapping("/api/health")
    public Map<String, Object> health() {
        return Map.of(
                "ok", true,
                "app", "FilterFresh",
                "backend", "java-spring-boot",
                "coach", "deterministic engine; live Gemini via api/coach.js");
    }

    @PostMapping("/api/coach")
    public CoachResponse coach(@RequestBody CoachRequest request) {
        LocalDate today = LocalDate.now();
        String kind = request.kind() == null ? "steps" : request.kind();
        List<HomeItem> items = request.items() != null ? request.items()
                : request.item() != null ? List.of(request.item()) : List.of();
        String message;
        if (("shopping".equals(kind) || "message".equals(kind)) && !items.isEmpty()) {
            message = FilterEngine.shoppingMessage(items, today);
        } else if (request.item() != null) {
            HomeItem item = request.item();
            message = item.name() + ": " + FilterEngine.daysLeftLabel(item, today).toLowerCase()
                    + ", due " + FilterEngine.dueDate(item) + ". "
                    + String.join(" ", FilterEngine.replacementSteps(item, today));
        } else {
            message = "Add an item first, then the coach can plan around it.";
        }
        return new CoachResponse(message, List.of(
                "Write the install date on the new filter frame with a marker.",
                "Keep one spare of the size you use most.",
                "Follow the manufacturer instructions; general guidance only, not professional advice."),
                "demo");
    }

    @PostMapping("/api/summary")
    public Map<String, Object> summary(@RequestBody List<HomeItem> items) {
        LocalDate today = LocalDate.now();
        return Map.of(
                "total", items.size(),
                "overdue", items.stream().filter(i -> FilterEngine.urgencyFor(i, today) == FilterEngine.Urgency.OVERDUE).count(),
                "dueSoon", items.stream().filter(i -> FilterEngine.urgencyFor(i, today) == FilterEngine.Urgency.DUE_SOON).count(),
                "fresh", items.stream().filter(i -> FilterEngine.urgencyFor(i, today) == FilterEngine.Urgency.FRESH).count(),
                "moneyNext30", FilterEngine.moneyNext30(items, today),
                "shoppingByStore", FilterEngine.shoppingList(items, today).keySet());
    }
}
