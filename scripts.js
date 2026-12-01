/**
 * Sun Valley Roasts Coffee Co. - Main JavaScript
 * Author: Garrett Chin
 *
 * Tools & Libraries Used:
 * - jQuery 3.7.1 (https://jquery.com/)
 * - jQuery UI 1.14.1 (https://jqueryui.com/) - Accordion & Datepicker Widgets
 * - Google Fonts: Cabin & Open Sans
 *
 * Asset & Image Sources:
 * - Custom SVG brand logo created by Garrett Chin
 * - Hero slideshow & menu photography sourced from [Insert your photo source, e.g., Unsplash / Pexels / personal photography]
 */

"use strict";

const STORAGE_KEY = "sunValleyFavoriteOrder";

$(document).ready(function () {
    // 1. Initialize Hero Slideshow / Carousel
    initHeroCarousel();

    // 2. Initialize jQuery UI Widgets (Brew Guide Accordion & Pickup Datepicker)
    initJQueryUIWidgets();

    // 3. Load Signature Cafe Menu via AJAX
    loadCafeMenu();

    // 4. Initialize Web Storage Favorite Order Feature
    initFavoriteOrderStorage();
});

/**
 * 1. HERO SLIDESHOW / CAROUSEL
 * Powers previous/next buttons, indicator dots, and auto-advance timer.
 */
function initHeroCarousel() {
    const $slides = $(".carousel-slide");
    const $dots = $(".carousel-dots .dot");
    const totalSlides = $slides.length;
    let currentIndex = 0;
    let autoSlideTimer = null;
    const slideIntervalMs = 5000;

    if (totalSlides === 0) {
        return;
    }

    function showSlide(index) {
        currentIndex = (index + totalSlides) % totalSlides;

        $slides.removeClass("is-active").stop(true, true).fadeOut(350);
        $slides.eq(currentIndex).addClass("is-active").stop(true, true).fadeIn(350);

        $dots.removeClass("is-active").attr("aria-pressed", "false");
        $dots.eq(currentIndex).addClass("is-active").attr("aria-pressed", "true");
    }

    function startAutoSlide() {
        stopAutoSlide();
        autoSlideTimer = setInterval(function () {
            showSlide(currentIndex + 1);
        }, slideIntervalMs);
    }

    function stopAutoSlide() {
        if (autoSlideTimer !== null) {
            clearInterval(autoSlideTimer);
            autoSlideTimer = null;
        }
    }

    $(".next-btn").on("click", function () {
        showSlide(currentIndex + 1);
        startAutoSlide();
    });

    $(".prev-btn").on("click", function () {
        showSlide(currentIndex - 1);
        startAutoSlide();
    });

    $dots.on("click", function () {
        const targetIndex = Number($(this).data("slide"));
        showSlide(targetIndex);
        startAutoSlide();
    });

    $(".carousel-wrapper").on("mouseenter", stopAutoSlide).on("mouseleave", startAutoSlide);

    // Initialize starting slide
    $slides.hide().eq(0).show().addClass("is-active");
    startAutoSlide();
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
 * Saves, retrieves, displays, and clears the user's favorite drink order.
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

        // Combine optional milk & sweetener details cleanly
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

        // Restore all form inputs on page reload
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