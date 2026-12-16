/* =========================================================
   CROOKED GATE
   SITE INITIALIZATION & EVENT HANDLERS
   ========================================================= */


/* =========================================================
   GLOBAL CLICK HANDLER
   ========================================================= */

document.addEventListener(
  "click",
  event => {


    /* -----------------------------------------------------
       PRODUCT SIZE
       ----------------------------------------------------- */

    const sizeButton =
      event.target.closest(
        ".size-button"
      );


    if (
      sizeButton
    ) {

      selectProductSize(

        sizeButton.dataset.product,

        sizeButton.dataset.size,

        sizeButton

      );

      return;

    }


    /* -----------------------------------------------------
       ADD TO PANTRY
       ----------------------------------------------------- */

    const addButton =
      event.target.closest(
        "[data-add-product]"
      );


    if (
      addButton
    ) {

      handleProductAdd(
        addButton
      );

      return;

    }


    /* -----------------------------------------------------
       DECREASE QUANTITY
       ----------------------------------------------------- */

    const minusButton =
      event.target.closest(
        "[data-cart-minus]"
      );


    if (
      minusButton
    ) {

      changeQuantity(

        Number(
          minusButton.dataset.cartMinus
        ),

        -1

      );

      return;

    }


    /* -----------------------------------------------------
       INCREASE QUANTITY
       ----------------------------------------------------- */

    const plusButton =
      event.target.closest(
        "[data-cart-plus]"
      );


    if (
      plusButton
    ) {

      changeQuantity(

        Number(
          plusButton.dataset.cartPlus
        ),

        1

      );

      return;

    }


    /* -----------------------------------------------------
       REMOVE PANTRY ITEM
       ----------------------------------------------------- */

    const removeButton =
      event.target.closest(
        "[data-cart-remove]"
      );


    if (
      removeButton
    ) {

      removeCartItem(

        Number(
          removeButton.dataset.cartRemove
        )

      );

      return;

    }

  }
);


/* =========================================================
   FULFILLMENT METHOD
   ========================================================= */

document.addEventListener(
  "change",
  event => {

    const fulfillmentInput =
      event.target.closest(
        "[data-fulfillment-method]"
      );


    if (
      !fulfillmentInput
    ) {
      return;
    }


    setFulfillmentMethod(
      fulfillmentInput.dataset.fulfillmentMethod
    );

  }
);


/* =========================================================
   STATIC BUTTONS
   ========================================================= */

document
  .getElementById(
    "pantryButton"
  )
  ?.addEventListener(
    "click",
    openPantry
  );


document
  .getElementById(
    "closePantryButton"
  )
  ?.addEventListener(
    "click",
    closePantry
  );


document
  .getElementById(
    "pantryOverlay"
  )
  ?.addEventListener(
    "click",
    closePantry
  );


document
  .getElementById(
    "keepShoppingButton"
  )
  ?.addEventListener(
    "click",
    closePantry
  );


document
  .getElementById(
    "checkoutButton"
  )
  ?.addEventListener(
    "click",
    checkoutWithSquare
  );


/* =========================================================
   ESCAPE KEY
   ========================================================= */

document.addEventListener(
  "keydown",
  event => {

    if (
      event.key ===
      "Escape"
    ) {

      closePantry();

    }

  }
);


/* =========================================================
   START CROOKED GATE
   ========================================================= */

ensureFulfillmentStyles();

renderProductGrid();

renderPantry();

handleOrderCompleteReturn();


/* =========================================================
   TOP BAR: value message on every page
   ========================================================= */

document.querySelectorAll(".topbar").forEach(bar => {
  bar.textContent =
    "Small batch · Real herbs & spices · Family recipes · Ships anywhere in California";
});


/* =========================================================
   VISITOR TRACKING: Cloudflare Web Analytics (no cookies)
   ========================================================= */

(function () {
  if (document.querySelector("script[data-cf-beacon]")) return;
  const beacon = document.createElement("script");
  beacon.defer = true;
  beacon.src = "https://static.cloudflareinsights.com/beacon.min.js";
  beacon.setAttribute("data-cf-beacon", '{"token": "128f69955d784ac29ba7586223287f86"}');
  document.head.appendChild(beacon);
})();

/* =========================================================
   META PIXEL (Crooked Gate Website dataset)
   PageView everywhere, ViewContent on blend pages,
   AddToCart, InitiateCheckout, Purchase on return.
   ========================================================= */

(function () {
  const PIXEL_ID = "1498427605759638";

  if (window.fbq) return;

  !function (f, b, e, v, n, t, s) {
    if (f.fbq) return; n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0";
    n.queue = []; t = b.createElement(e); t.async = !0;
    t.src = v; s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");

  fbq("init", PIXEL_ID);
  fbq("track", "PageView");

  // Blend pages: /seasonings/<id>/
  const blend = (location.pathname.match(/^\/seasonings\/([a-z0-9-]+)\/?$/) || [])[1];
  if (blend) {
    fbq("track", "ViewContent", {
      content_ids: [blend],
      content_type: "product"
    });
  }

  // Add to pantry
  if (typeof addProductToPantry === "function") {
    const originalAdd = addProductToPantry;
    addProductToPantry = function (productId, size) {
      const result = originalAdd.apply(this, arguments);
      try {
        const price =
          (typeof CROOKED_GATE_SIZES !== "undefined" && CROOKED_GATE_SIZES[size]) || undefined;
        fbq("track", "AddToCart", {
          content_ids: [productId],
          content_type: "product",
          value: price,
          currency: "USD"
        });
      } catch (e) {}
      return result;
    };
  }

  function cartValue() {
    try {
      return cart.reduce(
        (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
        0
      );
    } catch (e) {
      return 0;
    }
  }

  // Head to checkout
  document.addEventListener("click", event => {
    if (!event.target.closest || !event.target.closest("#checkoutButton")) return;
    const value = cartValue();
    try { sessionStorage.setItem("cgCheckoutValue", String(value)); } catch (e) {}
    fbq("track", "InitiateCheckout", { value, currency: "USD" });
  }, true);

  // Back from Square with ?order=complete
  try {
    const nav = performance.getEntriesByType("navigation")[0];
    const firstUrl = nav ? nav.name : location.href;
    if (/[?&]order=complete\b/.test(firstUrl)) {
      const value = Number(sessionStorage.getItem("cgCheckoutValue")) || undefined;
      if (sessionStorage.getItem("cgPurchaseSent") !== firstUrl) {
        fbq("track", "Purchase", { value, currency: "USD" });
        sessionStorage.setItem("cgPurchaseSent", firstUrl);
      }
      sessionStorage.removeItem("cgCheckoutValue");
    }
  } catch (e) {}
})();
