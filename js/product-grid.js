/* =========================================================
   CROOKED GATE
   PRODUCT GRID
   ========================================================= */


/* =========================================================
   CURRENT SIZE SELECTIONS
   ========================================================= */

const selectedSizes = {};


/* =========================================================
   RENDER PRODUCT GRID
   ========================================================= */

function renderProductGrid() {

  const grid =
    document.getElementById(
      "productGrid"
    );


  if (!grid) {
    return;
  }


  grid.innerHTML =
    CROOKED_GATE_PRODUCTS
      .map(product => {

        selectedSizes[product.id] =
          selectedSizes[product.id] ||
          "2 oz";


        /* -------------------------------------------------
           LIVE PRODUCT PAGES
           Add product IDs here as their pages are completed.
           ------------------------------------------------- */

        const liveProductPages = [
          "ranch",
          "poultry-rub"
        ];


        const hasProductPage = true;


        const productImage =
          hasProductPage
            ? `

              <a
                class="product-label-link"
                href="${product.url}"
              >

                ${product.photo ? `
                <div class="food-frame">
                  <img
                    src="${product.photo}"
                    alt="Dinner made with Crooked Gate ${product.name}"
                    loading="lazy"
                  >
                  <img
                    class="label-inset"
                    src="${product.image}"
                    alt="Crooked Gate ${product.name} label"
                    loading="lazy"
                  >
                </div>
                ` : `
                <div class="label-frame">

                  <img
                    src="${product.image}"
                    alt="Crooked Gate No. ${product.number} ${product.name}"
                  >

                </div>
                `}

              </a>

            `
            : `

              <div class="label-frame">

                <img
                  src="${product.image}"
                  alt="Crooked Gate No. ${product.number} ${product.name}"
                >

              </div>

            `;


        const productName =
          hasProductPage
            ? `

              <a
                class="product-name"
                href="${product.url}"
              >
                ${product.name}
              </a>

            `
            : `

              <div class="product-name">
                ${product.name}
              </div>

            `;


        const exploreLink =
          hasProductPage
            ? `

              <a
                class="view-product"
                href="${product.url}"
              >
                Explore ${product.name} →
              </a>

            `
            : "";


        return `

          <article class="product-card" id="p-${product.id}">

            ${productImage}


            <div class="product-info">

              <div class="product-number">
                Family Recipe
              </div>


              ${productName}


              <p class="product-description">
                ${product.description}
              </p>


              ${exploreLink}


              <div class="buy-box">

                <span class="choose-label">
                  Choose Your Bag
                </span>


                <div class="size-options">

                  <button
                    class="size-button selected"
                    type="button"
                    data-product="${product.id}"
                    data-size="2 oz"
                  >
                    2 OZ · $6
                  </button>


                  <button
                    class="size-button"
                    type="button"
                    data-product="${product.id}"
                    data-size="8 oz"
                  >
                    8 OZ · $20
                  </button>

                </div>


                <button
                  class="add-pantry"
                  type="button"
                  data-add-product="${product.id}"
                >
                  Add to Pantry
                </button>

              </div>

            </div>

          </article>

        `;

      })
      .join("");

}


/* =========================================================
   SIZE SELECTION
   ========================================================= */

function selectProductSize(
  productId,
  size,
  clickedButton
) {

  selectedSizes[productId] =
    size;


  document
    .querySelectorAll(
      `.size-button[data-product="${productId}"]`
    )
    .forEach(button => {

      button.classList.remove(
        "selected"
      );

    });


  clickedButton.classList.add(
    "selected"
  );

}


/* =========================================================
   PRODUCT ADD BUTTON
   ========================================================= */

function handleProductAdd(button) {

  /*
   * Prevent a second tap during the temporary
   * "Added to Pantry" state from overwriting
   * the button's real original text.
   */

  if (
    button.classList.contains(
      "added"
    )
  ) {
    return;
  }


  const productId =
    button.dataset.addProduct;


  const size =
    selectedSizes[productId] ||
    "2 oz";


  const product =
    addProductToPantry(
      productId,
      size
    );


  if (!product) {
    return;
  }


  /*
   * Save the real button label once.
   */

  if (
    !button.dataset.originalText
  ) {

    button.dataset.originalText =
      button.textContent.trim();

  }


  button.classList.add(
    "added"
  );


  button.textContent =
    "✓ Added to Pantry";


  setTimeout(() => {

    button.classList.remove(
      "added"
    );


    button.textContent =
      button.dataset.originalText;

  }, 1000);


  showToast(
    `✓ ${product.name}, ${size}, added to the pantry.`
  );

}


/* =========================================================
   BLEND STRIP: every blend named up top, tap to jump to it
   ========================================================= */

function renderBlendStrip() {
  const strip = document.getElementById("blendStrip");
  if (!strip) return;
  strip.innerHTML = CROOKED_GATE_PRODUCTS
    .filter(p => p.id !== "sticker-pack")
    .map(p => `
      <a class="blend-chip" href="#p-${p.id}">
        <img src="${p.image}" alt="" loading="lazy">
        <span>${p.name}</span>
      </a>`)
    .join("");
}

renderBlendStrip();
