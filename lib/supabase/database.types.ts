export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      restaurants: {
        Row: {
          address: string
          created_at: string | null
          email: string
          id: string
          is_active: boolean | null
          name: string
          phone: string
          settings: Json | null
          updated_at: string | null
        }
        Insert: {
          address: string
          created_at?: string | null
          email: string
          id?: string
          is_active?: boolean | null
          name: string
          phone: string
          settings?: Json | null
          updated_at?: string | null
        }
        Update: {
          address?: string
          created_at?: string | null
          email?: string
          id?: string
          is_active?: boolean | null
          name?: string
          phone?: string
          settings?: Json | null
          updated_at?: string | null
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          restaurant_id: string | null
          sort_order: number | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          restaurant_id?: string | null
          sort_order?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          restaurant_id?: string | null
          sort_order?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "categories_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      dishes: {
        Row: {
          base_price: number
          category_id: string | null
          created_at: string | null
          description: string | null
          id: string
          image_ids: string[] | null
          is_active: boolean | null
          name: string
          number: string
          restaurant_id: string | null
          show_choose_drink: boolean | null
          sort_index: number | null
          stock_status: string
          updated_at: string | null
          vat_code: string
          vat_rate: number
        }
        Insert: {
          base_price: number
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          image_ids?: string[] | null
          is_active?: boolean | null
          name: string
          number: string
          restaurant_id?: string | null
          show_choose_drink?: boolean | null
          sort_index?: number | null
          stock_status: string
          updated_at?: string | null
          vat_code: string
          vat_rate: number
        }
        Update: {
          base_price?: number
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          image_ids?: string[] | null
          is_active?: boolean | null
          name?: string
          number?: string
          restaurant_id?: string | null
          show_choose_drink?: boolean | null
          sort_index?: number | null
          stock_status?: string
          updated_at?: string | null
          vat_code?: string
          vat_rate?: number
        }
        Relationships: [
          {
            foreignKeyName: "dishes_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dishes_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      dish_ingredients: {
        Row: {
          additional_price: number | null
          created_at: string | null
          dish_id: string | null
          id: string
          ingredient_id: string | null
          is_default: boolean | null
          is_required: boolean | null
          quantity: number | null
          restrictions: Json | null
          updated_at: string | null
        }
        Insert: {
          additional_price?: number | null
          created_at?: string | null
          dish_id?: string | null
          id?: string
          ingredient_id?: string | null
          is_default?: boolean | null
          is_required?: boolean | null
          quantity?: number | null
          restrictions?: Json | null
          updated_at?: string | null
        }
        Update: {
          additional_price?: number | null
          created_at?: string | null
          dish_id?: string | null
          id?: string
          ingredient_id?: string | null
          is_default?: boolean | null
          is_required?: boolean | null
          quantity?: number | null
          restrictions?: Json | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dish_ingredients_dish_id_fkey"
            columns: ["dish_id"]
            isOneToOne: false
            referencedRelation: "dishes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dish_ingredients_ingredient_id_fkey"
            columns: ["ingredient_id"]
            isOneToOne: false
            referencedRelation: "ingredients"
            referencedColumns: ["id"]
          },
        ]
      }
      ingredient_categories: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          restaurant_id: string | null
          sort_order: number | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          restaurant_id?: string | null
          sort_order?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          restaurant_id?: string | null
          sort_order?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ingredient_categories_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      ingredients: {
        Row: {
          base_price: number
          category_id: string | null
          created_at: string | null
          description: string | null
          flags: Json | null
          id: string
          image_id: string | null
          is_active: boolean | null
          name: string
          price_adjustments: Json | null
          restaurant_id: string | null
          sort_index: number | null
          stock_status: string
          updated_at: string | null
          usage_count: number | null
          vat_code: string
          vat_rate: number
        }
        Insert: {
          base_price?: number
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          flags?: Json | null
          id?: string
          image_id?: string | null
          is_active?: boolean | null
          name: string
          price_adjustments?: Json | null
          restaurant_id?: string | null
          sort_index?: number | null
          stock_status?: string
          updated_at?: string | null
          usage_count?: number | null
          vat_code?: string
          vat_rate?: number
        }
        Update: {
          base_price?: number
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          flags?: Json | null
          id?: string
          image_id?: string | null
          is_active?: boolean | null
          name?: string
          price_adjustments?: Json | null
          restaurant_id?: string | null
          sort_index?: number | null
          stock_status?: string
          updated_at?: string | null
          usage_count?: number | null
          vat_code?: string
          vat_rate?: number
        }
        Relationships: [
          {
            foreignKeyName: "ingredients_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "ingredient_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ingredients_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          created_at: string | null
          customer_address: string | null
          customer_email: string | null
          customer_name: string
          customer_phone: string
          discount_amount: number | null
          discount_code: string | null
          id: string
          notes: string | null
          order_number: string
          order_type: string
          payment_method: string | null
          payment_status: string | null
          restaurant_id: string | null
          scheduled_at: string | null
          status: string
          subtotal: number
          tax_amount: number
          total_amount: number
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          customer_address?: string | null
          customer_email?: string | null
          customer_name: string
          customer_phone: string
          discount_amount?: number | null
          discount_code?: string | null
          id?: string
          notes?: string | null
          order_number: string
          order_type: string
          payment_method?: string | null
          payment_status?: string | null
          restaurant_id?: string | null
          scheduled_at?: string | null
          status: string
          subtotal: number
          tax_amount: number
          total_amount: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          customer_address?: string | null
          customer_email?: string | null
          customer_name?: string
          customer_phone?: string
          discount_amount?: number | null
          discount_code?: string | null
          id?: string
          notes?: string | null
          order_number?: string
          order_type?: string
          payment_method?: string | null
          payment_status?: string | null
          restaurant_id?: string | null
          scheduled_at?: string | null
          status?: string
          subtotal?: number
          tax_amount?: number
          total_amount?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          adjustments: number | null
          base_price: number
          created_at: string | null
          dish_id: string | null
          dish_name: string
          id: string
          line_total: number
          order_id: string | null
          quantity: number
          selected_drink: string | null
          selected_ingredients: string[] | null
        }
        Insert: {
          adjustments?: number | null
          base_price: number
          created_at?: string | null
          dish_id?: string | null
          dish_name: string
          id?: string
          line_total: number
          order_id?: string | null
          quantity: number
          selected_drink?: string | null
          selected_ingredients?: string[] | null
        }
        Update: {
          adjustments?: number | null
          base_price?: number
          created_at?: string | null
          dish_id?: string | null
          dish_name?: string
          id?: string
          line_total?: number
          order_id?: string | null
          quantity?: number
          selected_drink?: string | null
          selected_ingredients?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_dish_id_fkey"
            columns: ["dish_id"]
            isOneToOne: false
            referencedRelation: "dishes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      opening_hours: {
        Row: {
          close_time: string | null
          created_at: string | null
          day_of_week: number
          id: string
          is_closed: boolean | null
          open_time: string | null
          restaurant_id: string | null
          service_type: string
          updated_at: string | null
        }
        Insert: {
          close_time?: string | null
          created_at?: string | null
          day_of_week: number
          id?: string
          is_closed?: boolean | null
          open_time?: string | null
          restaurant_id?: string | null
          service_type: string
          updated_at?: string | null
        }
        Update: {
          close_time?: string | null
          created_at?: string | null
          day_of_week?: number
          id?: string
          is_closed?: boolean | null
          open_time?: string | null
          restaurant_id?: string | null
          service_type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "opening_hours_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}