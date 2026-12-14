/* =========================================================
   CROOKED GATE
   PRODUCT CATALOG
   ========================================================= */


/* =========================================================
   PRODUCT CATALOG
   ========================================================= */

const CROOKED_GATE_PRODUCTS = [

  {
    id: "ranch",
    photo: "/img/t/card-ranch.jpg",
    number: "01",
    name: "Ranch",
    image: "/IMG_5974.jpeg",
    url: "/seasonings/ranch/",
    description:
      "Good on burgers, fries, potatoes, chicken and vegetables."
  },

  {
    id: "poultry-rub",
    photo: "/img/t/card-poultry-rub.jpg",
    number: "02",
    name: "Poultry Rub",
    image: "/IMG_5973.jpeg",
    url: "/seasonings/poultry-rub/",
    description:
      "Good on chicken, turkey, potatoes and roasted vegetables."
  },

  {
    id: "butchers-blend",
    photo: "/img/t/card-butchers-blend.jpg",
    number: "03",
    name: "Butcher's Blend",
    image: "/IMG_5972.jpeg",
    url: "/seasonings/butchers-blend/",
    description:
      "Good on steak, burgers, pork, potatoes and vegetables."
  },

  {
    id: "smokehouse-rub",
    photo: "/img/t/card-smokehouse-rub.jpg",
    number: "04",
    name: "Smokehouse Rub",
    image: "/IMG_5971.jpeg",
    url: "/seasonings/smokehouse-rub/",
    description:
      "Good on pork, chicken, ribs, potatoes and grilled vegetables."
  },

  {
    id: "bbq-rub",
    photo: "/img/t/card-bbq-rub.jpg",
    number: "05",
    name: "BBQ Rub",
    image: "/IMG_5970.jpeg",
    url: "/seasonings/bbq-rub/",
    description:
      "Good on chicken, pork, burgers, ribs and roasted vegetables."
  },

  {
    id: "taco",
    photo: "/img/t/card-taco.jpg",
    number: "06",
    name: "Taco",
    image: "/IMG_5969.jpeg",
    url: "/seasonings/taco/",
    description:
      "Good in tacos, ground beef, chicken, rice and beans."
  },

  {
    id: "fajitas",
    photo: "/img/t/card-fajitas.jpg",
    number: "07",
    name: "Fajitas",
    image: "/IMG_5968.jpeg",
    url: "/seasonings/fajitas/",
    description:
      "Good with chicken, steak, peppers, onions and rice."
  },

  {
    id: "moms-spaghetti",
    photo: "/img/t/card-moms-spaghetti.jpg",
    number: "08",
    name: "Mom's Spaghetti",
    image: "/IMG_5967.jpeg",
    url: "/seasonings/moms-spaghetti/",
    description:
      "Made for pasta, meat sauce, meatballs and garlic bread."
  },

  {
    id: "italian-seasoning",
    photo: "/img/t/card-italian-seasoning.jpg",
    number: "09",
    name: "Italian Seasoning",
    image: "/IMG_5966.jpeg",
    url: "/seasonings/italian-seasoning/",
    description:
      "Good in pasta, vegetables, chicken, bread and marinades."
  },

  {
    id: "homestead-blend",
    number: "11",
    name: "Homestead Blend",
    image: "/IMG_5964.jpeg",
    url: "/seasonings/homestead-blend/",
    description:
      "Good on meat, potatoes, vegetables, soups and everyday meals."
  },

  {
    id: "dads-season-all",
    number: "14",
    name: "Dad's Season All",
    image: "/IMG_DADS14.jpeg",
    url: "/seasonings/dads-season-all/",
    description:
      "Goes on whatever, when you want a little kick."
  }

];


/* =========================================================
   PRICES
   DISPLAY ONLY

   REAL CHECKOUT PRICES ARE CONTROLLED BY THE
   CLOUDFLARE WORKER.
   ========================================================= */

const CROOKED_GATE_SIZES = {
  "2 oz": 6,
  "8 oz": 20
};


/* =========================================================
   EXTRAS (NOT SEASONING BLENDS)
   ========================================================= */

const CROOKED_GATE_EXTRAS = {
  "sticker-pack": {
    id: "sticker-pack",
    number: "",
    name: "Kitchen Sticker Pack",
    size: "12 stickers",
    price: 8
  }
};


/* =========================================================
   DEALS
   DISPLAY ONLY. THE CHECKOUT WORKER APPLIES THE SAME RULES.
   ========================================================= */

function getCrookedGateDeals(items) {
  const count = (filter) =>
    items
      .filter(filter)
      .reduce((sum, item) => sum + item.quantity, 0);

  const deals = [];

  const smallBags =
    count(item => item.size === "2 oz");
  const pickThreeSets =
    Math.floor(smallBags / 3);

  if (pickThreeSets > 0) {
    deals.push({
      name: "Pick 3 Deal: any 3 small bags for $15",
      amount: pickThreeSets * 3
    });
  }

  const tacoPairs =
    Math.min(
      count(item => item.id === "taco" && item.size === "8 oz"),
      count(item => item.id === "moms-spaghetti" && item.size === "8 oz")
    );

  if (tacoPairs > 0) {
    deals.push({
      name: "Taco + Spaghetti Night",
      amount: tacoPairs * 4
    });
  }

  return deals;
}
