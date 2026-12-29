package com.aryanmouli.filterfresh;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Pure engine mirroring lib/filters.ts in the app: due dates,
 * urgency (fresh / dueSoon / overdue), next-30-days shopping list
 * grouped by store type, money totals, and plain-words coach steps.
 * General guidance only, not professional advice.
 */
public final class FilterEngine {

    public enum Urgency { FRESH, DUE_SOON, OVERDUE }

    private FilterEngine() {
    }

    public static LocalDate dueDate(HomeItem item) {
        return item.installedDate().plusDays(Math.max(0, item.lifespanDays()));
    }

    public static long daysLeft(HomeItem item, LocalDate today) {
        return ChronoUnit.DAYS.between(today, dueDate(item));
    }

    public static Urgency urgencyFor(HomeItem item, LocalDate today) {
        long left = daysLeft(item, today);
        if (left < 0) {
            return Urgency.OVERDUE;
        }
        if (left <= 14) {
            return Urgency.DUE_SOON;
        }
        return Urgency.FRESH;
    }

    public static String daysLeftLabel(HomeItem item, LocalDate today) {
        long left = daysLeft(item, today);
        if (left < 0) {
            long n = Math.abs(left);
            return n + (n == 1 ? " day overdue" : " days overdue");
        }
        if (left == 0) {
            return "Due today";
        }
        if (left == 1) {
            return "1 day left";
        }
        return left + " days left";
    }

    public static double lifespanUsed(HomeItem item, LocalDate today) {
        if (item.lifespanDays() <= 0) {
            return 0.0;
        }
        long used = ChronoUnit.DAYS.between(item.installedDate(), today);
        return Math.max(0.0, Math.min(1.0, (double) used / item.lifespanDays()));
    }

    public static List<HomeItem> dueOrder(List<HomeItem> items, LocalDate today) {
        List<HomeItem> sorted = new ArrayList<>(items);
        sorted.sort(Comparator.comparingLong((HomeItem i) -> daysLeft(i, today))
                .thenComparing(Comparator.comparingDouble(HomeItem::cost).reversed()));
        return sorted;
    }

    public static List<HomeItem> dueWithin30(List<HomeItem> items, LocalDate today) {
        return dueOrder(items, today).stream()
                .filter(i -> daysLeft(i, today) <= 30)
                .toList();
    }

    public static double moneyNext30(List<HomeItem> items, LocalDate today) {
        return dueWithin30(items, today).stream().mapToDouble(HomeItem::cost).sum();
    }

    /** Next-30-days shopping list grouped by store type, soonest first inside each group. */
    public static Map<String, List<HomeItem>> shoppingList(List<HomeItem> items, LocalDate today) {
        Map<String, List<HomeItem>> groups = new LinkedHashMap<>();
        for (HomeItem item : dueWithin30(items, today)) {
            groups.computeIfAbsent(item.storeType(), k -> new ArrayList<>()).add(item);
        }
        return groups;
    }

    public static List<String> validate(HomeItem item, LocalDate today) {
        List<String> errors = new ArrayList<>();
        if (item.name() == null || item.name().isBlank()) {
            errors.add("Name the item.");
        }
        if (item.location() == null || item.location().isBlank()) {
            errors.add("Add where it lives.");
        }
        if (item.installedDate() == null) {
            errors.add("Pick a valid installed date.");
        } else if (item.installedDate().isAfter(today)) {
            errors.add("Installed date cannot be in the future.");
        }
        if (item.lifespanDays() < 1 || item.lifespanDays() > 3650) {
            errors.add("Lifespan must be 1 to 3650 days.");
        }
        if (item.cost() < 0 || item.cost() > 100000) {
            errors.add("Cost must be 0 or more.");
        }
        return errors;
    }

    /** Plain-words replacement steps per item type. */
    public static List<String> replacementSteps(HomeItem item, LocalDate today) {
        List<String> steps = new ArrayList<>();
        String size = item.sizeNote() != null && !item.sizeNote().isBlank()
                ? " (" + item.sizeNote().trim() + ")" : "";
        steps.add("Buy the replacement first" + size + " so the old one is never out longer than a minute.");
        steps.add("Note the due date: " + dueDate(item) + " (" + daysLeftLabel(item, today).toLowerCase() + ").");
        switch (item.type() == null ? "other" : item.type()) {
            case "hvac" -> {
                steps.add("Turn the system off at the thermostat before you open the filter slot.");
                steps.add("Slide the old filter out and note the airflow arrow direction.");
                steps.add("Slide the new filter in with the arrow pointing toward the unit, then close the cover and turn the system back on.");
            }
            case "alarm" -> {
                steps.add("Twist or slide the alarm off its base as the manual describes.");
                steps.add("Swap in fresh batteries of the listed type, matching the plus and minus marks.");
                steps.add("Refit the alarm and press the test button until it sounds. Test alarms regularly.");
            }
            case "fridge" -> {
                steps.add("Locate the filter housing, usually inside the fridge or at the base grille.");
                steps.add("Twist or pull the old filter out; keep a towel ready for drips.");
                steps.add("Push the new filter in until it clicks, then flush water as the manual directs.");
            }
            case "water" -> {
                steps.add("Shut off the water supply to the filter and relieve pressure as the manual describes.");
                steps.add("Swap the cartridge, checking the seals sit flat.");
                steps.add("Turn the water back on slowly, check for leaks, and flush as the manual directs.");
            }
            case "bulb" -> {
                steps.add("Switch the light off and let the old bulb cool fully.");
                steps.add("Unscrew the old bulb and screw the new one in snugly, not forced.");
                steps.add("Switch on and check the light looks even.");
            }
            case "vacuum" -> {
                steps.add("Unplug the vacuum before opening the bag compartment.");
                steps.add("Pull the old bag out by its collar so dust stays sealed inside.");
                steps.add("Fit the new bag collar firmly, close the compartment, and check suction.");
            }
            default -> {
                steps.add("Follow the manufacturer instructions for this item.");
                steps.add("Swap the old part for the new one, keeping fixings in order.");
                steps.add("Test that everything works before you put tools away.");
            }
        }
        steps.add("Mark it replaced in FilterFresh so the clock resets for the next cycle.");
        return steps;
    }

    public static String shoppingMessage(List<HomeItem> items, LocalDate today) {
        Map<String, List<HomeItem>> groups = shoppingList(items, today);
        if (groups.isEmpty()) {
            return "Nothing is due in the next 30 days, so the shopping list is empty.";
        }
        StringBuilder sb = new StringBuilder("Home restock list for the next 30 days. ");
        groups.forEach((store, list) -> {
            sb.append(store).append(": ");
            for (int i = 0; i < list.size(); i++) {
                HomeItem item = list.get(i);
                if (i > 0) {
                    sb.append("; ");
                }
                sb.append(item.name());
                if (item.sizeNote() != null && !item.sizeNote().isBlank()) {
                    sb.append(" (").append(item.sizeNote().trim()).append(")");
                }
                sb.append(" for ").append(item.location())
                        .append(", ").append(daysLeftLabel(item, today).toLowerCase());
            }
            sb.append(". ");
        });
        sb.append("Estimated total $").append(String.format("%.2f", moneyNext30(items, today))).append(".");
        return sb.toString();
    }
}
