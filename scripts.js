/**
 * Sun Valley Roasts Coffee Co. - Main JavaScript
 * Author: Garrett Chin
 *
 * Tools & Libraries Used:
 * - jQuery 3.7.1 (https://jquery.com/)
 * - jQuery UI 1.14.1 (https://jqueryui.com/) - Accordion & Datepicker Widgets
 * - Slick Carousel 1.8.1 (https://kenwheeler.github.io/slick/) - Hero Fade Slideshow
 * - Google Fonts: Cabin & Open Sans
 *
 * Asset & Image Sources:
 * - Custom SVG brand logo created by Garrett Chin
 * - Hero slideshow & menu photography sourced from [Insert your photo source, e.g., Unsplash / Pexels]
 */

"use strict";

const STORAGE_KEY = "sunValleyFavoriteOrder";

$(document).ready(function () {
    // 1. Initialize Hero Slideshow / Carousel (Slick Plugin)
    initHeroCarousel();

    // 2. Initialize jQuery UI Widgets (Brew Guide Accordion & Pickup Datepicker)
    initJQueryUIWidgets();

    // 3. Load Signature Cafe Menu via AJAX
    loadCafeMenu();

    // 4. Initialize Web Storage Favorite Order Feature
    initFavoriteOrderStorage();
});

/**
 * 1. HERO SLIDESHOW / CAROUSEL (Slick Carousel Plugin)
 * Initializes the fade slideshow on .fade with dots, infinite loop, and smooth linear fade.
 */
function initHeroCarousel() {
    const $carousel = $(".fade");

    if ($carousel.length > 0 && $.fn.slick) {
        $carousel.slick({
            dots: true,
            infinite: true,
            speed: 500,
            fade: true,
            cssEase: "linear",
            autoplay: true,
            autoplaySpeed: 5000
        });
    }
}

/**
 * 2. JQUERY UI WIDGETS
 * Initializes the interactive Brew Guide accordion and Pickup Datepicker.
 */
function initJQueryUIWidgets() {
    const $accordion = $("#brew-accordion");
    if ($accordion.length > 0 && $.fn.accordion) {
        $accordion.accordion({
            heightStyle: "content",
            collapsible: true,
            active: 0
        });
    }

    const $pickupDate = $("#pickup-date");
    if ($pickupDate.length > 0 && $.fn.datepicker) {
        $pickupDate.datepicker({
            minDate: 0,
            dateFormat: "mm/dd/yy"
        });
    }
}

/**
 * 3. AJAX / JSON MENU LOADER
 * Fetches menu items from local JSON via jQuery AJAX and renders into #menu-grid.
 */
function loadCafeMenu() {
    const $menuGrid = $("#menu-grid");

    $.ajax({
        url: "menu/menu.json",
        method: "GET",
        dataType: "json"
    })
        .done(function (data) {
            $menuGrid.empty();

            if (!data || !Array.isArray(data.menuItems) || data.menuItems.length === 0) {
                $menuGrid.html("<p>No menu items are currently available.</p>");
                return;
            }

            $.each(data.menuItems, function (_index, item) {
                const $card = $("<article>", { class: "menu-card" });

                const $img = $("<img>", {
                    src: item.image,
                    alt: item.alt,
                    class: "menu-card-img"
                });

                const $body = $("<div>", { class: "menu-card-body" });

                const $header = $("<div>", { class: "menu-card-header" }).append(
                    $("<h3>", { text: item.name }),
                    $("<span>", { class: "menu-price", text: item.price })
                );

                const $meta = $("<p>", {
                    class: "menu-meta",
                    text: `${item.category} • ${item.roast}`
                });

                const $desc = $("<p>", {
                    class: "menu-desc",
                    text: item.description
                });

                $body.append($header, $meta, $desc);
                $card.append($img, $body);
                $menuGrid.append($card);
            });
        })
        .fail(function (_jqXHR, textStatus, errorThrown) {
            $menuGrid.html(
                "<p class='error-msg'>Unable to load the menu right now. Please refresh the page.</p>"
            );
            console.warn("Menu AJAX request failed:", textStatus, errorThrown);
        });
}

/**
 * 4. WEB STORAGE (LOCALSTORAGE)
 * Saves, retrieves, displays, and clears the user's favorite drink & pastry order.
 */
function initFavoriteOrderStorage() {
    displaySavedOrder();

    $("#favorite-order-form").on("submit", function (event) {
        event.preventDefault();

        const orderData = {
            name: $("#customer-name").val().trim(),
            drink: $("#favorite-drink").val(),
            milk: $("#milk-choice").val(),
            sweetener: $("#sweetener-choice").val(),
            temp: $("#temp-choice").val(),
            pastry: $("#favorite-pastry").val(),
            notes: $("#custom-notes").val().trim(),
            pickupDate: $("#pickup-date").val().trim(),
            pickupTime: $("#pickup-time").val().trim()
        };

        if (!orderData.name || !orderData.drink) {
            return;
        }

        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(orderData));
            displaySavedOrder();
        } catch (error) {
            console.warn("Could not save order to localStorage:", error);
        }
    });

    $("#clear-order-btn").on("click", function () {
        try {
            localStorage.removeItem(STORAGE_KEY);
            $("#saved-order-banner").attr("hidden", true);
            $("#favorite-order-form")[0].reset();
        } catch (error) {
            console.warn("Could not remove order from localStorage:", error);
        }
    });
}

function displaySavedOrder() {
    let rawData = null;

    try {
        rawData = localStorage.getItem(STORAGE_KEY);
    } catch (error) {
        console.warn("Unable to read from localStorage:", error);
        return;
    }

    if (!rawData) {
        return;
    }

    try {
        const savedOrder = JSON.parse(rawData);

        const customizations = [savedOrder.milk, savedOrder.sweetener].filter(Boolean);
        const customPart = customizations.length > 0 ? ` (${customizations.join(", ")})` : "";
        const pastryPart = savedOrder.pastry ? ` + ${savedOrder.pastry}` : "";
        const pickupPart =
            savedOrder.pickupDate && savedOrder.pickupTime
                ? ` — Pickup: ${savedOrder.pickupDate} at ${savedOrder.pickupTime}`
                : "";
        const notesPart = savedOrder.notes ? ` | Notes: "${savedOrder.notes}"` : "";

        const message = `Welcome back, ${savedOrder.name}! Your usual order: ${savedOrder.temp} ${savedOrder.drink}${customPart}${pastryPart}${pickupPart}${notesPart}.`;

        $("#saved-order-text").text(message);
        $("#saved-order-banner").removeAttr("hidden");

        $("#customer-name").val(savedOrder.name);
        $("#favorite-drink").val(savedOrder.drink);
        $("#milk-choice").val(savedOrder.milk || "");
        $("#sweetener-choice").val(savedOrder.sweetener || "");
        $("#temp-choice").val(savedOrder.temp || "Hot");
        $("#favorite-pastry").val(savedOrder.pastry || "");
        $("#custom-notes").val(savedOrder.notes || "");
        $("#pickup-date").val(savedOrder.pickupDate || "");
        $("#pickup-time").val(savedOrder.pickupTime || "");
    } catch (error) {
        console.warn("Corrupted localStorage data cleared:", error);
        localStorage.removeItem(STORAGE_KEY);
    }
}
$("#current-year").text(new Date().getFullYear());