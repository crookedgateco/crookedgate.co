const EXTRAS = {
  "sticker-pack": {
    name: "Kitchen Sticker Pack (12 stickers)",
    size: "12 stickers",
    amount: 800,
    ounces: 1
  }
};


/*
  DEALS
  Same rules as getCrookedGateDeals() in js/products.js.
  Amounts are in cents.
*/
function calculateDeals(items) {
  const count = (filter) =>
    items
      .filter(filter)
      .reduce((sum, item) => sum + Number(item.quantity), 0);

  const discounts = [];

  const pickThreeSets =
    Math.floor(count(item => item.size === "2 oz") / 3);

  if (pickThreeSets > 0) {
    discounts.push({
      name: "Pick 3 Deal",
      type: "FIXED_AMOUNT",
      amount_money: { amount: pickThreeSets * 300, currency: "USD" },
      scope: "ORDER"
    });
  }

  const tacoPairs =
    Math.min(
      count(item => item.id === "taco" && item.size === "8 oz"),
      count(item => item.id === "moms-spaghetti" && item.size === "8 oz")
    );

  if (tacoPairs > 0) {
    discounts.push({
      name: "Taco + Spaghetti Night",
      type: "FIXED_AMOUNT",
      amount_money: { amount: tacoPairs * 400, currency: "USD" },
      scope: "ORDER"
    });
  }

  return discounts;
}


const PRODUCTS = {
  "dads-season-all": {
    adHocName: "Dad's Season All",
    adHocAmounts: { "2 oz": 600, "8 oz": 2000 },
    ounces: { "2 oz": 2, "8 oz": 8 }
  },

  ranch: {
    catalogObjectIds: {
      "2 oz": "HMVKA6RPGJKGJKVMNUE6TNMV",
      "8 oz": "QZKG3TLGDOSDVAQONCZDOSBF"
    },
    ounces: { "2 oz": 2, "8 oz": 8 }
  },

  "poultry-rub": {
    catalogObjectIds: {
      "2 oz": "PAHVOIQTMK7JVMWN63CFWJAX",
      "8 oz": "MKL7S3LT7TCC4YP76YFVMVR7"
    },
    ounces: { "2 oz": 2, "8 oz": 8 }
  },

  "butchers-blend": {
    catalogObjectIds: {
      "2 oz": "OJR7QL3NCZ3Y6KS4VXKXVLIN",
      "8 oz": "WI6NUUMOPYWNOJYPL7MGR27Q"
    },
    ounces: { "2 oz": 2, "8 oz": 8 }
  },

  "smokehouse-rub": {
    catalogObjectIds: {
      "2 oz": "ZF3N7SUMGYHL3THTAL3LHD42",
      "8 oz": "46BHBDQJP5TIUELV7J6KHV75"
    },
    ounces: { "2 oz": 2, "8 oz": 8 }
  },

  "bbq-rub": {
    catalogObjectIds: {
      "2 oz": "IOSJ25ZOJQD7CHD7PMQZ77TQ",
      "8 oz": "2XDQ377MXQ6PWAKZTHJAQMVM"
    },
    ounces: { "2 oz": 2, "8 oz": 8 }
  },

  taco: {
    catalogObjectIds: {
      "2 oz": "2XUXSC7TFSXW6RLOA2FJGLCE",
      "8 oz": "B3WWWAE5D7CIPR4ZQNH7IOOK"
    },
    ounces: { "2 oz": 2, "8 oz": 8 }
  },

  fajitas: {
    catalogObjectIds: {
      "2 oz": "MLTXV2LL4WJ3JRSNEMGQN732",
      "8 oz": "MA5LD7OUT6Y6YFOY2DQS6UF3"
    },
    ounces: { "2 oz": 2, "8 oz": 8 }
  },

  "moms-spaghetti": {
    catalogObjectIds: {
      "2 oz": "IVB6RUS2O7VISHUB227SJ2X5",
      "8 oz": "C4BQSKYX6EEKH2Z55I3KJFR7"
    },
    ounces: { "2 oz": 2, "8 oz": 8 }
  },

  "italian-seasoning": {
    catalogObjectIds: {
      "2 oz": "ZVVAUE352SWCGBEDYJTBZDB4",
      "8 oz": "RRNTWNO7IMBKOGHG23VRZ6IN"
    },
    ounces: { "2 oz": 2, "8 oz": 8 }
  },

  "homestead-blend": {
    catalogObjectIds: {
      "2 oz": "UI5LHCHDFDIVLOTZQYSP3YHV",
      "8 oz": "D7XC7EOPHYPPFNTJC5HWNBYC"
    },
    ounces: { "2 oz": 2, "8 oz": 8 }
  }
};


const ALLOWED_ORIGINS = new Set([
  "https://crookedgate.co",
  "https://www.crookedgate.co"
]);


function corsHeaders(request) {
  const origin = request.headers.get("Origin");

  const allowedOrigin =
    ALLOWED_ORIGINS.has(origin)
      ? origin
      : "https://crookedgate.co";

  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin",
    "Content-Type": "application/json"
  };
}


function jsonResponse(request, body, status = 200) {
  return new Response(
    JSON.stringify(body),
    {
      status,
      headers: corsHeaders(request)
    }
  );
}


/*
  SHIPPING
  Flat $5 California shipping.
  Free on orders of $30 or more (after deal discounts).
  Amounts are in cents.
*/
const FLAT_SHIPPING = 500;
const FREE_SHIPPING_MIN = 3000;


function merchandiseCents(items, discounts) {
  let total = 0;

  for (const item of items) {
    const quantity =
      Number(item.quantity) || 0;

    if (EXTRAS[item.id]) {
      total += EXTRAS[item.id].amount * quantity;
    } else {
      total += (item.size === "8 oz" ? 2000 : 600) * quantity;
    }
  }

  for (const discount of discounts) {
    total -= discount.amount_money.amount;
  }

  return total;
}


function calculateShipping(productOunces, merchandise) {
  const shippingWeight =
    productOunces + 3;

  if (shippingWeight <= 80) {
    return merchandise >= FREE_SHIPPING_MIN
      ? 0
      : FLAT_SHIPPING;
  }

  throw new Error(
    "Orders over 5 lb cannot currently be shipped through online checkout."
  );
}


function buildLineItems(items) {
  const lineItems = [];
  let productOunces = 0;

  for (const item of items) {
    const extra =
      EXTRAS[item.id];

    if (extra) {
      const extraQuantity =
        Number(item.quantity);

      if (
        item.size !== extra.size ||
        !Number.isInteger(extraQuantity) ||
        extraQuantity < 1 ||
        extraQuantity > 50
      ) {
        throw new Error(
          "One of the item quantities is invalid."
        );
      }

      lineItems.push({
        name:
          extra.name,

        quantity:
          String(extraQuantity),

        base_price_money: {
          amount:
            extra.amount,
          currency:
            "USD"
        }
      });

      productOunces +=
        extra.ounces *
        extraQuantity;

      continue;
    }


    const product =
      PRODUCTS[item.id];

    if (!product) {
      throw new Error(
        "One of the products in the pantry is not available."
      );
    }


    const size =
      item.size;

    if (
      size !== "2 oz" &&
      size !== "8 oz"
    ) {
      throw new Error(
        "One of the selected bag sizes is not available."
      );
    }


    const quantity =
      Number(item.quantity);

    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 50
    ) {
      throw new Error(
        "One of the item quantities is invalid."
      );
    }


    if (product.adHocName) {
      lineItems.push({
        name:
          product.adHocName + " (" + size + ")",

        quantity:
          String(quantity),

        base_price_money: {
          amount:
            product.adHocAmounts[size],
          currency:
            "USD"
        }
      });

      productOunces +=
        product.ounces[size] *
        quantity;

      continue;
    }


    const catalogObjectId =
      product.catalogObjectIds[size];

    if (!catalogObjectId) {
      throw new Error(
        "One of the selected products is not available."
      );
    }


    lineItems.push({
      catalog_object_id:
        catalogObjectId,

      quantity:
        String(quantity)
    });


    productOunces +=
      product.ounces[size] *
      quantity;
  }


  return {
    lineItems,
    productOunces
  };
}


async function createCheckout(request, env) {
  let body;


  try {
    body =
      await request.json();
  } catch {
    return jsonResponse(
      request,
      {
        error:
          "Checkout couldn't start. Please try again."
      },
      400
    );
  }


  if (
    !Array.isArray(body.items) ||
    body.items.length === 0
  ) {
    return jsonResponse(
      request,
      {
        error:
          "The pantry is empty."
      },
      400
    );
  }


  const fulfillment =
    body.fulfillment === "pickup"
      ? "pickup"
      : "shipping";


  let built;


  try {
    built =
      buildLineItems(
        body.items
      );
  } catch (error) {
    return jsonResponse(
      request,
      {
        error:
          error.message
      },
      400
    );
  }


  const order = {
    location_id:
      env.SQUARE_LOCATION_ID,

    line_items:
      built.lineItems,

    pricing_options: {
      auto_apply_taxes:
        true
    }
  };


  const discounts =
    calculateDeals(
      body.items
    );

  if (discounts.length > 0) {
    order.discounts =
      discounts;
  }


  /*
    SHIPPING

    Crooked Gate does not collect the customer's
    shipping address.

    The customer sees the California-only notice
    on Crooked Gate, then Square collects the
    shipping address during secure checkout.
  */

  if (
    fulfillment === "shipping"
  ) {
    let shippingAmount;


    try {
      shippingAmount =
        calculateShipping(
          built.productOunces,
          merchandiseCents(body.items, discounts)
        );
    } catch (error) {
      return jsonResponse(
        request,
        {
          error:
            error.message
        },
        400
      );
    }


    if (shippingAmount > 0) order.service_charges = [
      {
        name:
          "Shipping",

        calculation_phase:
          "SUBTOTAL_PHASE",

        amount_money: {
          amount:
            shippingAmount,

          currency:
            "USD"
        },

        taxable:
          true
      }
    ];
  }


  /*
    PICKUP
  */

  if (
    fulfillment === "pickup"
  ) {
    order.fulfillments = [
      {
        type:
          "PICKUP",

        state:
          "PROPOSED",

        pickup_details: {
          schedule_type:
            "ASAP",

          prep_time_duration:
            "PT48H",

          recipient: {
            display_name:
              "Online Customer"
          },

          note:
            "Local pickup in Lincoln, CA."
        }
      }
    ];
  }


  /*
    SQUARE CHECKOUT

    For shipping orders, Square collects the
    customer's shipping address.

    For pickup orders, Square does not request
    a shipping address.
  */

  const squarePayload = {
    idempotency_key:
      crypto.randomUUID(),

    description:
      fulfillment === "pickup"
        ? "Crooked Gate Seasonings - Local Pickup - Lincoln, CA"
        : "Crooked Gate Seasonings - California Shipping",

    order,

    checkout_options: {
      allow_tipping:
        false,

      redirect_url:
        "https://crookedgate.co/?order=complete",

      ask_for_shipping_address:
        fulfillment === "shipping"
    },

    payment_note:
      fulfillment === "pickup"
        ? "LOCAL PICKUP - LINCOLN, CA - ADD 1 FREE STICKER"
        : "CROOKED GATE WEBSITE ORDER - CALIFORNIA SHIPPING - ADD 1 FREE STICKER"
  };


  let squareResponse;


  try {
    squareResponse =
      await fetch(
        "https://connect.squareup.com/v2/online-checkout/payment-links",
        {
          method:
            "POST",

          headers: {
            "Authorization":
              `Bearer ${env.SQUARE_ACCESS_TOKEN}`,

            "Square-Version":
              "2026-08-19",

            "Content-Type":
              "application/json"
          },

          body:
            JSON.stringify(
              squarePayload
            )
        }
      );
  } catch (error) {
    console.error(
      "Square network error:",
      error
    );

    return jsonResponse(
      request,
      {
        error:
          "Checkout couldn't start. Please try again."
      },
      502
    );
  }


  let squareData;


  try {
    squareData =
      await squareResponse.json();
  } catch {
    squareData = {};
  }


  if (
    !squareResponse.ok
  ) {
    console.error(
      "Square checkout error:",
      squareResponse.status,
      JSON.stringify(squareData)
    );

    return jsonResponse(
      request,
      {
        error:
          "Checkout couldn't start. Please try again."
      },
      502
    );
  }


  const checkoutUrl =
    squareData.payment_link?.long_url ||
    squareData.payment_link?.url;


  if (
    !checkoutUrl
  ) {
    console.error(
      "Square checkout missing URL:",
      JSON.stringify(squareData)
    );

    return jsonResponse(
      request,
      {
        error:
          "Checkout couldn't start. Please try again."
      },
      502
    );
  }


  return jsonResponse(
    request,
    {
      checkoutUrl
    }
  );
}


export default {
  async fetch(request, env) {

    if (
      request.method === "OPTIONS"
    ) {
      return new Response(
        null,
        {
          status: 204,
          headers:
            corsHeaders(request)
        }
      );
    }


    const url =
      new URL(request.url);


    if (
      request.method === "POST" &&
      url.pathname === "/checkout"
    ) {
      return createCheckout(
        request,
        env
      );
    }


    return jsonResponse(
      request,
      {
        error:
          "Not found."
      },
      404
    );
  }
};
