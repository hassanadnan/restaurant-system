import type { Dish, Category, Order, Restaurant, User, Ingredient, IngredientCategory } from "./types"

export const mockRestaurant: Restaurant = {
  id: "rest-1",
  name: "Bistro Stockholm",
  address: "Drottninggatan 45, 111 21 Stockholm",
  phone: "+46 8 123 456 78",
  email: "info@bistrostockholm.se",
  openingHours: {
    monday: { open: "11:00", close: "22:00", closed: false },
    tuesday: { open: "11:00", close: "22:00", closed: false },
    wednesday: { open: "11:00", close: "22:00", closed: false },
    thursday: { open: "11:00", close: "23:00", closed: false },
    friday: { open: "11:00", close: "23:00", closed: false },
    saturday: { open: "12:00", close: "23:00", closed: false },
    sunday: { open: "12:00", close: "21:00", closed: false },
  },
  isOpen: true,
}

export const mockCategories: Category[] = [
  { id: "cat-1", name: "Förrätter", description: "Läckra förrätter", sortOrder: 1, isActive: true, dishCount: 5 },
  {
    id: "cat-2",
    name: "Huvudrätter",
    description: "Våra populära huvudrätter",
    sortOrder: 2,
    isActive: true,
    dishCount: 12,
  },
  { id: "cat-3", name: "Desserter", description: "Söta avslutningar", sortOrder: 3, isActive: true, dishCount: 6 },
  { id: "cat-4", name: "Drycker", description: "Drycker och cocktails", sortOrder: 4, isActive: true, dishCount: 8 },
]

export const mockDishes: Dish[] = [
  {
    id: "dish-1",
    number: "001",
    name: "Klassisk Caesar Sallad",
    description: "Fräsch romansallad med krutonger, parmesan och vår hemlagade caesardressing",
    categoryId: "cat-1",
    price: 145,
    restrictions: ["vegetarisk"],
    choose_drink_flag: false,
    stock_status: "in_stock",
    imageIds: ["/caesar-salad.png"],
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-01-20"),
  },
  {
    id: "dish-2",
    number: "002",
    name: "Grillad Lax",
    description: "Färsk lax grillad till perfektion, serverad med rostad potatis och säsongens grönsaker",
    categoryId: "cat-2",
    price: 285,
    restrictions: ["glutenfri"],
    choose_drink_flag: true,
    stock_status: "in_stock",
    imageIds: ["/grilled-salmon-plate.png"],
    createdAt: new Date("2024-01-10"),
    updatedAt: new Date("2024-01-18"),
  },
  {
    id: "dish-3",
    number: "003",
    name: "Chokladfondant",
    description: "Varm chokladkaka med flytande kärna, serverad med vaniljglass",
    categoryId: "cat-3",
    price: 95,
    restrictions: ["vegetarisk"],
    choose_drink_flag: false,
    stock_status: "low",
    imageIds: ["/chocolate-fondant.png"],
    createdAt: new Date("2024-01-12"),
    updatedAt: new Date("2024-01-19"),
  },
]

export const mockOrders: Order[] = [
  {
    id: "order-1",
    customer_id: "cust-1",
    items: [
      {
        id: "item-1",
        dishId: "dish-1",
        name: "Klassisk Caesar Sallad",
        basePrice: 145,
        qty: 2,
        selectedIngredients: [],
        adjustments: 0,
        lineTotal: 290,
      },
    ],
    totals: { subtotal: 290, tax: 72.5, total: 362.5 },
    discounts: 0,
    type: "pickup",
    status: "pending",
    customerInfo: {
      name: "Anna Andersson",
      phone: "+46 70 123 45 67",
      email: "anna@example.com",
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "order-2",
    customer_id: "cust-2",
    items: [
      {
        id: "item-2",
        dishId: "dish-2",
        name: "Grillad Lax",
        basePrice: 285,
        qty: 1,
        selectedIngredients: ["ing-1"],
        adjustments: 15,
        lineTotal: 300,
      },
      {
        id: "item-3",
        dishId: "dish-3",
        name: "Chokladfondant",
        basePrice: 95,
        qty: 1,
        selectedIngredients: [],
        adjustments: 0,
        lineTotal: 95,
      },
    ],
    totals: { subtotal: 395, tax: 98.75, total: 493.75 },
    discounts: 0,
    type: "delivery",
    status: "preparing",
    customerInfo: {
      name: "Erik Johansson",
      phone: "+46 70 987 65 43",
      email: "erik@example.com",
      address: "Storgatan 12, 111 22 Stockholm",
    },
    createdAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
    updatedAt: new Date(Date.now() - 15 * 60 * 1000), // 15 minutes ago
  },
  {
    id: "order-3",
    customer_id: "cust-3",
    items: [
      {
        id: "item-4",
        dishId: "dish-1",
        name: "Klassisk Caesar Sallad",
        basePrice: 145,
        qty: 1,
        selectedIngredients: ["ing-2"],
        adjustments: 25,
        lineTotal: 170,
      },
    ],
    totals: { subtotal: 170, tax: 42.5, total: 212.5 },
    discounts: 0,
    type: "pickup",
    status: "ready",
    customerInfo: {
      name: "Maria Svensson",
      phone: "+46 70 555 44 33",
      email: "maria@example.com",
    },
    createdAt: new Date(Date.now() - 45 * 60 * 1000), // 45 minutes ago
    updatedAt: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
  },
  {
    id: "order-4",
    customer_id: "cust-4",
    items: [
      {
        id: "item-5",
        dishId: "dish-2",
        name: "Grillad Lax",
        basePrice: 285,
        qty: 2,
        selectedIngredients: [],
        adjustments: 0,
        lineTotal: 570,
      },
    ],
    totals: { subtotal: 570, tax: 142.5, total: 712.5 },
    discounts: 50,
    type: "delivery",
    status: "completed",
    customerInfo: {
      name: "Lars Nilsson",
      phone: "+46 70 111 22 33",
      email: "lars@example.com",
      address: "Vasagatan 8, 111 20 Stockholm",
    },
    createdAt: new Date(Date.now() - 120 * 60 * 1000), // 2 hours ago
    updatedAt: new Date(Date.now() - 60 * 60 * 1000), // 1 hour ago
  },
  {
    id: "order-5",
    customer_id: "cust-5",
    items: [
      {
        id: "item-6",
        dishId: "dish-3",
        name: "Chokladfondant",
        basePrice: 95,
        qty: 3,
        selectedIngredients: [],
        adjustments: 0,
        lineTotal: 285,
      },
    ],
    totals: { subtotal: 285, tax: 71.25, total: 356.25 },
    discounts: 0,
    type: "pickup",
    status: "pending",
    customerInfo: {
      name: "Sofia Lindberg",
      phone: "+46 70 999 88 77",
      email: "sofia@example.com",
    },
    createdAt: new Date(Date.now() - 10 * 60 * 1000), // 10 minutes ago
    updatedAt: new Date(Date.now() - 10 * 60 * 1000),
  },
]

export const mockUser: User = {
  id: "user-1",
  email: "admin@bistrostockholm.se",
  name: "Erik Svensson",
  role: "admin",
  restaurantId: "rest-1",
}

export const mockIngredients: Ingredient[] = [
  {
    id: "ing-1",
    categoryId: "ing-cat-1",
    name: "Extra Parmesan",
    description: "Färsk riven parmesan",
    base_price: 15,
    tax_rate: 0.25,
    adjustments: 0,
    flags: ["vegetarisk"],
    stock_status: "in_stock" as const,
    usage_count: 45,
    createdAt: new Date("2024-01-10"),
    updatedAt: new Date("2024-01-20"),
  },
  {
    id: "ing-2",
    categoryId: "ing-cat-1",
    name: "Bacon",
    description: "Krispigt bacon",
    base_price: 25,
    tax_rate: 0.25,
    adjustments: 0,
    flags: [],
    stock_status: "in_stock" as const,
    usage_count: 32,
    createdAt: new Date("2024-01-12"),
    updatedAt: new Date("2024-01-18"),
  },
  {
    id: "ing-3",
    categoryId: "ing-cat-2",
    name: "Avokado",
    description: "Färsk avokado",
    base_price: 20,
    tax_rate: 0.25,
    adjustments: 0,
    flags: ["vegan", "glutenfri"],
    stock_status: "low" as const,
    usage_count: 28,
    createdAt: new Date("2024-01-14"),
    updatedAt: new Date("2024-01-19"),
  },
]

export const mockIngredientCategories: IngredientCategory[] = [
  { id: "ing-cat-1", name: "Proteiner & Ost", sortOrder: 1 },
  { id: "ing-cat-2", name: "Grönsaker", sortOrder: 2 },
  { id: "ing-cat-3", name: "Såser & Dressingar", sortOrder: 3 },
]
