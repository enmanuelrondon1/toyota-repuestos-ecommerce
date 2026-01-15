//src/lib/database.types.ts
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.1";
  };
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: {
          extensions?: Json;
          operationName?: string;
          query?: string;
          variables?: Json;
        };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      carrito_items: {
        Row: {
          cantidad: number;
          created_at: string | null;
          id: number;
          producto_id: number;
          updated_at: string | null;
          user_id: string;
        };
        Insert: {
          cantidad?: number;
          created_at?: string | null;
          id?: number;
          producto_id: number;
          updated_at?: string | null;
          user_id: string;
        };
        Update: {
          cantidad?: number;
          created_at?: string | null;
          id?: number;
          producto_id?: number;
          updated_at?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "carrito_items_producto_id_fkey";
            columns: ["producto_id"];
            isOneToOne: false;
            referencedRelation: "productos";
            referencedColumns: ["id"];
          }
        ];
      };
      categorias: {
        Row: {
          created_at: string;
          descripcion: string | null;
          id: number;
          nombre: string;
        };
        Insert: {
          created_at?: string;
          descripcion?: string | null;
          id?: number;
          nombre: string;
        };
        Update: {
          created_at?: string;
          descripcion?: string | null;
          id?: number;
          nombre?: string;
        };
        Relationships: [];
      };
      favoritos: {
        Row: {
          created_at: string;
          id: number;
          producto_id: number;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: number;
          producto_id: number;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: number;
          producto_id?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "favoritos_producto_id_fkey";
            columns: ["producto_id"];
            isOneToOne: false;
            referencedRelation: "productos";
            referencedColumns: ["id"];
          }
        ];
      };
      orden_items: {
        Row: {
          cantidad: number;
          created_at: string;
          id: number;
          orden_id: number | null;
          precio_unitario: number;
          producto_id: number | null;
          subtotal: number;
        };
        Insert: {
          cantidad: number;
          created_at?: string;
          id?: number;
          orden_id?: number | null;
          precio_unitario: number;
          producto_id?: number | null;
          subtotal: number;
        };
        Update: {
          cantidad?: number;
          created_at?: string;
          id?: number;
          orden_id?: number | null;
          precio_unitario?: number;
          producto_id?: number | null;
          subtotal?: number;
        };
        Relationships: [
          {
            foreignKeyName: "orden_items_orden_id_fkey";
            columns: ["orden_id"];
            isOneToOne: false;
            referencedRelation: "ordenes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orden_items_producto_id_fkey";
            columns: ["producto_id"];
            isOneToOne: false;
            referencedRelation: "productos";
            referencedColumns: ["id"];
          }
        ];
      };
      ordenes: {
        Row: {
          cliente_email: string | null;
          cliente_nombre: string | null;
          cliente_telefono: string | null;
          created_at: string;
          direccion_envio: string | null;
          estado: string;
          id: number;
          total: number;
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          cliente_email?: string | null;
          cliente_nombre?: string | null;
          cliente_telefono?: string | null;
          created_at?: string;
          direccion_envio?: string | null;
          estado?: string;
          id?: number;
          total: number;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          cliente_email?: string | null;
          cliente_nombre?: string | null;
          cliente_telefono?: string | null;
          created_at?: string;
          direccion_envio?: string | null;
          estado?: string;
          id?: number;
          total?: number;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      productos: {
        Row: {
          categoria: string;
          codigo: string;
          created_at: string;
          descripcion: string | null;
          id: number;
          imagen: string | null;
          imagenes_adicionales: string[] | null;
          nombre: string;
          precio: number;
          stock: number;
          updated_at: string;
        };
        Insert: {
          categoria: string;
          codigo: string;
          created_at?: string;
          descripcion?: string | null;
          id?: number;
          imagen?: string | null;
          imagenes_adicionales?: string[] | null;
          nombre: string;
          precio: number;
          stock?: number;
          updated_at?: string;
        };
        Update: {
          categoria?: string;
          codigo?: string;
          created_at?: string;
          descripcion?: string | null;
          id?: number;
          imagen?: string | null;
          imagenes_adicionales?: string[] | null;
          nombre?: string;
          precio?: number;
          stock?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string | null;
          email: string;
          id: string;
          nombre: string;
          role: string | null;
          updated_at: string | null;
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string | null;
          email: string;
          id: string;
          nombre: string;
          role?: string | null;
          updated_at?: string | null;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string | null;
          email?: string;
          id?: string;
          nombre?: string;
          role?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      get_current_user_role: { Args: never; Returns: string };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
      DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] &
      DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R;
    }
    ? R
    : never
  : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I;
    }
    ? I
    : never
  : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U;
    }
    ? U
    : never
  : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const;