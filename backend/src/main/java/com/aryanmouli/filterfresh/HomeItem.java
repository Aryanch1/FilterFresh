package com.aryanmouli.filterfresh;

import java.time.LocalDate;

/** One tracked home consumable, mirroring the app model. */
public record HomeItem(
        String id,
        String name,
        String type,
        String location,
        LocalDate installedDate,
        int lifespanDays,
        double cost,
        String sizeNote,
        String storeType) {
}
