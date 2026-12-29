package com.aryanmouli.filterfresh;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;

/** Engine tests mirroring tests/filters.test.mjs in the app. */
class FilterEngineTest {

    private static final LocalDate TODAY = LocalDate.of(2026, 12, 29);

    private static HomeItem item(String id, String type, LocalDate installed, int lifespan,
                                 double cost, String store) {
        return new HomeItem(id, id, type, "Hallway", installed, lifespan, cost, "16x25x1", store);
    }

    @Test
    void dueDateAndDaysLeft() {
        HomeItem a = item("a", "hvac", LocalDate.of(2026, 10, 10), 90, 18, "hardware");
        assertEquals(LocalDate.of(2027, 1, 8), FilterEngine.dueDate(a));
        assertEquals(10, FilterEngine.daysLeft(a, TODAY));
        assertEquals("10 days left", FilterEngine.daysLeftLabel(a, TODAY));
        HomeItem overdue = item("b", "alarm", LocalDate.of(2026, 9, 20), 90, 9, "grocery");
        assertEquals(-10, FilterEngine.daysLeft(overdue, TODAY));
        assertEquals("10 days overdue", FilterEngine.daysLeftLabel(overdue, TODAY));
    }

    @Test
    void urgencyBands() {
        assertEquals(FilterEngine.Urgency.FRESH,
                FilterEngine.urgencyFor(item("f", "hvac", LocalDate.of(2026, 12, 20), 90, 18, "hardware"), TODAY));
        assertEquals(FilterEngine.Urgency.DUE_SOON,
                FilterEngine.urgencyFor(item("s", "hvac", LocalDate.of(2026, 10, 10), 90, 18, "hardware"), TODAY));
        assertEquals(FilterEngine.Urgency.OVERDUE,
                FilterEngine.urgencyFor(item("o", "hvac", LocalDate.of(2026, 9, 20), 90, 18, "hardware"), TODAY));
    }

    @Test
    void shoppingListAndMoney() {
        List<HomeItem> items = List.of(
                item("h1", "hvac", LocalDate.of(2026, 10, 10), 90, 18, "hardware"),
                item("g1", "alarm", LocalDate.of(2026, 9, 20), 90, 9, "grocery"),
                item("far", "fridge", LocalDate.of(2026, 12, 29), 180, 500, "online"));
        assertEquals(27.0, FilterEngine.moneyNext30(items, TODAY), 0.001);
        assertEquals(2, FilterEngine.shoppingList(items, TODAY).size());
        assertTrue(FilterEngine.shoppingMessage(items, TODAY).contains("hardware"));
    }

    @Test
    void stepsAndValidation() {
        HomeItem a = item("a", "hvac", LocalDate.of(2026, 10, 10), 90, 18, "hardware");
        assertTrue(String.join(" ", FilterEngine.replacementSteps(a, TODAY)).contains("airflow arrow"));
        assertTrue(FilterEngine.validate(a, TODAY).isEmpty());
        HomeItem bad = item("", "hvac", LocalDate.of(2027, 1, 1), 0, -1, "hardware");
        assertTrue(FilterEngine.validate(bad, TODAY).size() >= 3);
    }
}
