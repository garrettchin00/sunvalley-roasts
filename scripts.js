"use strict";

const STORAGE_KEY = "sunValleyFavoriteOrder";

$(document).ready(function () {
    // 1. Initialize Hero Slideshow / Carousel
    initHeroCarousel();

    // 2. Initialize jQuery UI Accordion Widget (Brew Guide)
    initBrewGuideWidget();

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

        $dots.removeClass("is-active").attr("aria-selected", "false");
        $dots.eq(currentIndex).addClass("is-active").attr("aria-selected", "true");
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
 * 2. JQUERY UI WIDGET / PLUGIN
 * Initializes the interactive Brew Guide accordion outside the carousel.
 */
function initBrewGuideWidget() {
    const $accordion = $("#brew-accordion");

    if ($accordion.length > 0 && $.fn.accordion) {
        $accordion.accordion({
            heightStyle: "content",
            collapsible: true,
            active: 0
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
            temp: $("#temp-choice").val()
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
        const message = `Welcome back, ${savedOrder.name}! Your usual order: ${savedOrder.temp} ${savedOrder.drink} (${savedOrder.milk}).`;

        $("#saved-order-text").text(message);
        $("#saved-order-banner").removeAttr("hidden");

        $("#customer-name").val(savedOrder.name);
        $("#favorite-drink").val(savedOrder.drink);
        $("#milk-choice").val(savedOrder.milk);
        $("#temp-choice").val(savedOrder.temp);
    } catch (error) {
        console.warn("Corrupted localStorage data cleared:", error);
        localStorage.removeItem(STORAGE_KEY);
    }
}