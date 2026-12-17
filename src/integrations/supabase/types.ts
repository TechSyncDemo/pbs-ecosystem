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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      app_settings: {
        Row: {
          category: string
          created_at: string
          id: string
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          id?: string
          key: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      authorizations: {
        Row: {
          code: string
          commission_rate: number
          created_at: string
          description: string | null
          fees: number
          id: string
          name: string
          status: string
          updated_at: string
          validity_days: number
        }
        ComputedFields: never
        Insert: {
          code: string
          commission_rate?: number
          created_at?: string
          description?: string | null
          fees?: number
          id?: string
          name: string
          status?: string
          updated_at?: string
          validity_days?: number
        }
        Update: {
          code?: string
          commission_rate?: number
          created_at?: string
          description?: string | null
          fees?: number
          id?: string
          name?: string
          status?: string
          updated_at?: string
          validity_days?: number
        }
        Relationships: []
      }
      center_courses: {
        Row: {
          center_id: string
          certificate_no: string | null
          commission_percent: number | null
          course_id: string
          created_at: string
          duration_override: number | null
          exam_value: number | null
          id: string
          kit_value: number | null
          notes: string | null
          registration_amount: number | null
          status: string
          updated_at: string
          valid_from: string | null
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          center_id: string
          certificate_no?: string | null
          commission_percent?: number | null
          course_id: string
          created_at?: string
          duration_override?: number | null
          exam_value?: number | null
          id?: string
          kit_value?: number | null
          notes?: string | null
          registration_amount?: number | null
          status?: string
          updated_at?: string
          valid_from?: string | null
          valid_until?: string | null
        }
        Update: {
          center_id?: string
          certificate_no?: string | null
          commission_percent?: number | null
          course_id?: string
          created_at?: string
          duration_override?: number | null
          exam_value?: number | null
          id?: string
          kit_value?: number | null
          notes?: string | null
          registration_amount?: number | null
          status?: string
          updated_at?: string
          valid_from?: string | null
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "center_courses_center_id_fkey"
            columns: ["center_id"]
            isOneToOne: false
            referencedRelation: "centers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "center_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      center_stock: {
        Row: {
          center_id: string
          id: string
          last_updated: string
          quantity: number
          stock_item_id: string
        }
        ComputedFields: never
        Insert: {
          center_id: string
          id?: string
          last_updated?: string
          quantity?: number
          stock_item_id: string
        }
        Update: {
          center_id?: string
          id?: string
          last_updated?: string
          quantity?: number
          stock_item_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "center_stock_center_id_fkey"
            columns: ["center_id"]
            isOneToOne: false
            referencedRelation: "centers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "center_stock_stock_item_id_fkey"
            columns: ["stock_item_id"]
            isOneToOne: false
            referencedRelation: "stock_items"
            referencedColumns: ["id"]
          },
        ]
      }
      centers: {
        Row: {
          address: string | null
          certificate_address: string | null
          city: string | null
          code: string
          communication_address: string | null
          contact_person: string | null
          coordinator_id: string | null
          created_at: string
          email: string | null
          id: string
          loyalty_points: number
          loyalty_reset_at: string | null
          name: string
          phone: string | null
          pincode: string | null
          state: string | null
          status: string | null
          updated_at: string
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          certificate_address?: string | null
          city?: string | null
          code: string
          communication_address?: string | null
          contact_person?: string | null
          coordinator_id?: string | null
          created_at?: string
          email?: string | null
          id?: string
          loyalty_points?: number
          loyalty_reset_at?: string | null
          name: string
          phone?: string | null
          pincode?: string | null
          state?: string | null
          status?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Update: {
          address?: string | null
          certificate_address?: string | null
          city?: string | null
          code?: string
          communication_address?: string | null
          contact_person?: string | null
          coordinator_id?: string | null
          created_at?: string
          email?: string | null
          id?: string
          loyalty_points?: number
          loyalty_reset_at?: string | null
          name?: string
          phone?: string | null
          pincode?: string | null
          state?: string | null
          status?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "centers_coordinator_id_fkey"
            columns: ["coordinator_id"]
            isOneToOne: false
            referencedRelation: "coordinators"
            referencedColumns: ["id"]
          },
        ]
      }
      coordinators: {
        Row: {
          assigned_centers: string[] | null
          created_at: string
          email: string
          id: string
          name: string
          phone: string | null
          region: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_centers?: string[] | null
          created_at?: string
          email: string
          id?: string
          name: string
          phone?: string | null
          region?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          assigned_centers?: string[] | null
          created_at?: string
          email?: string
          id?: string
          name?: string
          phone?: string | null
          region?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      coupon_redemptions: {
        Row: {
          center_id: string
          coupon_id: string
          discount_amount: number
          id: string
          order_id: string | null
          redeemed_at: string
        }
        ComputedFields: never
        Insert: {
          center_id: string
          coupon_id: string
          discount_amount?: number
          id?: string
          order_id?: string | null
          redeemed_at?: string
        }
        Update: {
          center_id?: string
          coupon_id?: string
          discount_amount?: number
          id?: string
          order_id?: string | null
          redeemed_at?: string
        }
        Relationships: []
      }
      coupons: {
        Row: {
          code: string
          created_at: string
          created_by: string | null
          description: string | null
          discount_type: string
          discount_value: number
          id: string
          max_discount: number | null
          min_order_amount: number
          per_center_limit: number | null
          status: string
          updated_at: string
          usage_count: number
          usage_limit: number | null
          valid_from: string
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          discount_type: string
          discount_value: number
          id?: string
          max_discount?: number | null
          min_order_amount?: number
          per_center_limit?: number | null
          status?: string
          updated_at?: string
          usage_count?: number
          usage_limit?: number | null
          valid_from?: string
          valid_until?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          discount_type?: string
          discount_value?: number
          id?: string
          max_discount?: number | null
          min_order_amount?: number
          per_center_limit?: number | null
          status?: string
          updated_at?: string
          usage_count?: number
          usage_limit?: number | null
          valid_from?: string
          valid_until?: string | null
        }
        Relationships: []
      }
      course_topics: {
        Row: {
          course_id: string
          created_at: string | null
          id: string
          max_marks: number | null
          sort_order: number | null
          topic_name: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string | null
          id?: string
          max_marks?: number | null
          sort_order?: number | null
          topic_name: string
        }
        Update: {
          course_id?: string
          created_at?: string | null
          id?: string
          max_marks?: number | null
          sort_order?: number | null
          topic_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_topics_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          authorization_id: string | null
          code: string
          created_at: string
          description: string | null
          duration_months: number
          exam_fee: number | null
          exam_portal_id: string | null
          fee: number
          id: string
          loyalty_points: number | null
          max_marks: number
          name: string
          passing_marks: number
          practical_max_marks: number
          status: string | null
          theory_max_marks: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          authorization_id?: string | null
          code: string
          created_at?: string
          description?: string | null
          duration_months?: number
          exam_fee?: number | null
          exam_portal_id?: string | null
          fee?: number
          id?: string
          loyalty_points?: number | null
          max_marks?: number
          name: string
          passing_marks?: number
          practical_max_marks?: number
          status?: string | null
          theory_max_marks?: number
          updated_at?: string
        }
        Update: {
          authorization_id?: string | null
          code?: string
          created_at?: string
          description?: string | null
          duration_months?: number
          exam_fee?: number | null
          exam_portal_id?: string | null
          fee?: number
          id?: string
          loyalty_points?: number | null
          max_marks?: number
          name?: string
          passing_marks?: number
          practical_max_marks?: number
          status?: string | null
          theory_max_marks?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "courses_authorization_id_fkey"
            columns: ["authorization_id"]
            isOneToOne: false
            referencedRelation: "authorizations"
            referencedColumns: ["id"]
          },
        ]
      }
      enquiries: {
        Row: {
          address: string | null
          center_id: string
          course_id: string | null
          created_at: string
          created_by: string | null
          email: string | null
          fees: number | null
          follow_up_date: string | null
          id: string
          name: string
          notes: string | null
          phone: string
          qualification: string | null
          remark: string | null
          source: string | null
          status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          center_id: string
          course_id?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          fees?: number | null
          follow_up_date?: string | null
          id?: string
          name: string
          notes?: string | null
          phone: string
          qualification?: string | null
          remark?: string | null
          source?: string | null
          status?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          center_id?: string
          course_id?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          fees?: number | null
          follow_up_date?: string | null
          id?: string
          name?: string
          notes?: string | null
          phone?: string
          qualification?: string | null
          remark?: string | null
          source?: string | null
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "enquiries_center_id_fkey"
            columns: ["center_id"]
            isOneToOne: false
            referencedRelation: "centers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enquiries_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_history: {
        Row: {
          completed_at: string
          created_at: string
          exam_id: string | null
          exam_title: string | null
          external_attempt_id: string
          id: string
          raw_payload: Json | null
          student_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          created_at?: string
          exam_id?: string | null
          exam_title?: string | null
          external_attempt_id: string
          id?: string
          raw_payload?: Json | null
          student_id: string
        }
        Update: {
          completed_at?: string
          created_at?: string
          exam_id?: string | null
          exam_title?: string | null
          external_attempt_id?: string
          id?: string
          raw_payload?: Json | null
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exam_history_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string
          id: string
          item_type: string
          order_id: string
          quantity: number
          stock_item_id: string
          total_price: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_type?: string
          order_id: string
          quantity?: number
          stock_item_id: string
          total_price: number
          unit_price: number
        }
        Update: {
          created_at?: string
          id?: string
          item_type?: string
          order_id?: string
          quantity?: number
          stock_item_id?: string
          total_price?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_stock_item_id_fkey"
            columns: ["stock_item_id"]
            isOneToOne: false
            referencedRelation: "stock_items"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          approved_by: string | null
          center_id: string
          coupon_code: string | null
          coupon_id: string | null
          created_at: string
          created_by: string | null
          discount_amount: number
          id: string
          notes: string | null
          order_no: string
          payment_id: string | null
          payment_status: string | null
          razorpay_order_id: string | null
          razorpay_payment_id: string | null
          razorpay_signature: string | null
          status: string | null
          stock_released_at: string | null
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_by?: string | null
          center_id: string
          coupon_code?: string | null
          coupon_id?: string | null
          created_at?: string
          created_by?: string | null
          discount_amount?: number
          id?: string
          notes?: string | null
          order_no: string
          payment_id?: string | null
          payment_status?: string | null
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          razorpay_signature?: string | null
          status?: string | null
          stock_released_at?: string | null
          total_amount?: number
          updated_at?: string
        }
        Update: {
          approved_by?: string | null
          center_id?: string
          coupon_code?: string | null
          coupon_id?: string | null
          created_at?: string
          created_by?: string | null
          discount_amount?: number
          id?: string
          notes?: string | null
          order_no?: string
          payment_id?: string | null
          payment_status?: string | null
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          razorpay_signature?: string | null
          status?: string | null
          stock_released_at?: string | null
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_center_id_fkey"
            columns: ["center_id"]
            isOneToOne: false
            referencedRelation: "centers"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          center_id: string | null
          created_at: string
          email: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          center_id?: string | null
          created_at?: string
          email: string
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          center_id?: string | null
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_center_id_fkey"
            columns: ["center_id"]
            isOneToOne: false
            referencedRelation: "centers"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_items: {
        Row: {
          category: string | null
          code: string
          course_id: string | null
          created_at: string
          description: string | null
          id: string
          name: string
          status: string | null
          unit_price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          code: string
          course_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name: string
          status?: string | null
          unit_price?: number
          updated_at?: string
        }
        Update: {
          category?: string | null
          code?: string
          course_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          status?: string | null
          unit_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_items_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      student_results: {
        Row: {
          certificate_no: string | null
          certificate_printed_at: string | null
          course_id: string
          created_at: string
          declared_by: string | null
          exam_date: string
          grace_marks: number
          id: string
          marks_obtained: number
          practical_grace: number
          practical_marks: number
          practical_submitted_at: string | null
          practical_total: number
          result_date: string | null
          status: string
          student_id: string
          theory_grace: number
          theory_marks: number
          theory_total: number
          total_marks: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          certificate_no?: string | null
          certificate_printed_at?: string | null
          course_id: string
          created_at?: string
          declared_by?: string | null
          exam_date?: string
          grace_marks?: number
          id?: string
          marks_obtained?: number
          practical_grace?: number
          practical_marks?: number
          practical_submitted_at?: string | null
          practical_total?: number
          result_date?: string | null
          status?: string
          student_id: string
          theory_grace?: number
          theory_marks?: number
          theory_total?: number
          total_marks?: number
          updated_at?: string
        }
        Update: {
          certificate_no?: string | null
          certificate_printed_at?: string | null
          course_id?: string
          created_at?: string
          declared_by?: string | null
          exam_date?: string
          grace_marks?: number
          id?: string
          marks_obtained?: number
          practical_grace?: number
          practical_marks?: number
          practical_submitted_at?: string | null
          practical_total?: number
          result_date?: string | null
          status?: string
          student_id?: string
          theory_grace?: number
          theory_marks?: number
          theory_total?: number
          total_marks?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_results_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_results_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      students: {
        Row: {
          address: string | null
          admission_date: string
          center_id: string
          city: string | null
          course_fee: number
          course_id: string
          created_at: string
          created_by: string | null
          date_of_birth: string | null
          email: string | null
          enquiry_id: string | null
          enrollment_no: string
          exam_completed_at: string | null
          exam_locked: boolean
          exam_portal_id: string | null
          exam_status: string
          fee_paid: number | null
          fee_pending: number | null
          gender: string | null
          guardian_name: string | null
          guardian_phone: string | null
          id: string
          name: string
          password: string | null
          phone: string
          pincode: string | null
          state: string | null
          status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          admission_date?: string
          center_id: string
          city?: string | null
          course_fee?: number
          course_id: string
          created_at?: string
          created_by?: string | null
          date_of_birth?: string | null
          email?: string | null
          enquiry_id?: string | null
          enrollment_no: string
          exam_completed_at?: string | null
          exam_locked?: boolean
          exam_portal_id?: string | null
          exam_status?: string
          fee_paid?: number | null
          fee_pending?: number | null
          gender?: string | null
          guardian_name?: string | null
          guardian_phone?: string | null
          id?: string
          name: string
          password?: string | null
          phone: string
          pincode?: string | null
          state?: string | null
          status?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          admission_date?: string
          center_id?: string
          city?: string | null
          course_fee?: number
          course_id?: string
          created_at?: string
          created_by?: string | null
          date_of_birth?: string | null
          email?: string | null
          enquiry_id?: string | null
          enrollment_no?: string
          exam_completed_at?: string | null
          exam_locked?: boolean
          exam_portal_id?: string | null
          exam_status?: string
          fee_paid?: number | null
          fee_pending?: number | null
          gender?: string | null
          guardian_name?: string | null
          guardian_phone?: string | null
          id?: string
          name?: string
          password?: string | null
          phone?: string
          pincode?: string | null
          state?: string | null
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "students_center_id_fkey"
            columns: ["center_id"]
            isOneToOne: false
            referencedRelation: "centers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "students_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "students_enquiry_id_fkey"
            columns: ["enquiry_id"]
            isOneToOne: false
            referencedRelation: "enquiries"
            referencedColumns: ["id"]
          },
        ]
      }
      support_ticket_replies: {
        Row: {
          created_at: string
          id: string
          message: string
          sender_id: string | null
          sender_type: string
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          sender_id?: string | null
          sender_type?: string
          ticket_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          sender_id?: string | null
          sender_type?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_ticket_replies_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          center_id: string | null
          created_at: string
          created_by: string | null
          description: string
          id: string
          priority: string
          status: string
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          center_id?: string | null
          created_at?: string
          created_by?: string | null
          description: string
          id?: string
          priority?: string
          status?: string
          subject: string
          updated_at?: string
        }
        Update: {
          center_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          priority?: string
          status?: string
          subject?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_tickets_center_id_fkey"
            columns: ["center_id"]
            isOneToOne: false
            referencedRelation: "centers"
            referencedColumns: ["id"]
          },
        ]
      }
      tutorial_authorizations: {
        Row: {
          authorization_id: string
          created_at: string
          id: string
          tutorial_id: string
        }
        ComputedFields: never
        Insert: {
          authorization_id: string
          created_at?: string
          id?: string
          tutorial_id: string
        }
        Update: {
          authorization_id?: string
          created_at?: string
          id?: string
          tutorial_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tutorial_authorizations_authorization_id_fkey"
            columns: ["authorization_id"]
            isOneToOne: false
            referencedRelation: "authorizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tutorial_authorizations_tutorial_id_fkey"
            columns: ["tutorial_id"]
            isOneToOne: false
            referencedRelation: "tutorials"
            referencedColumns: ["id"]
          },
        ]
      }
      tutorials: {
        Row: {
          category: string | null
          course_id: string | null
          created_at: string
          created_by: string | null
          description: string | null
          file_name: string | null
          file_size: number | null
          file_url: string | null
          id: string
          link: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          course_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          file_name?: string | null
          file_size?: number | null
          file_url?: string | null
          id?: string
          link?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          course_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          file_name?: string | null
          file_size?: number | null
          file_url?: string | null
          id?: string
          link?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tutorials_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apply_coupon_to_order: {
        Args: {
          _center_id: string
          _code: string
          _order_amount: number
          _order_id: string
        }
        Returns: Json
      }
      can_read_tutorial: { Args: { _tutorial_id: string }; Returns: boolean }
      decrement_stock: {
        Args: { p_center_id: string; p_course_id: string; p_quantity: number }
        Returns: undefined
      }
      finalize_order: {
        Args: {
          _order_id: string
          _payment_id?: string
          _razorpay_order_id?: string
          _signature?: string
        }
        Returns: undefined
      }
      generate_center_code: { Args: { state_code?: string }; Returns: string }
      generate_certificate_no: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_enrollment_no: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_order_no: { Args: Record<PropertyKey, never>; Returns: string }
      get_user_center_id: { Args: { _user_id: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_center_stock: {
        Args: {
          p_center_id: string
          p_quantity: number
          p_stock_item_id: string
        }
        Returns: undefined
      }
      submit_practical_marks: {
        Args: {
          _practical_marks: number
          _practical_total: number
          _result_id: string
        }
        Returns: undefined
      }
      tutorial_object_path: { Args: { value: string }; Returns: string }
      validate_coupon: {
        Args: { _center_id: string; _code: string; _order_amount: number }
        Returns: Json
      }
      verify_certificate: {
        Args: { _cert_id: string }
        Returns: {
          center_name: string
          certificate_id: string
          course_name: string
          enrollment_no: string
          grace_marks: number
          marks_obtained: number
          result_date: string
          status: string
          student_name: string
          total_marks: number
        }[]
      }
      verify_certificate_by_no: {
        Args: { _cert_no: string }
        Returns: {
          center_name: string
          certificate_no: string
          course_name: string
          enrollment_no: string
          grace_marks: number
          marks_obtained: number
          result_date: string
          status: string
          student_name: string
          total_marks: number
        }[]
      }
    }
    Enums: {
      app_role: "super_admin" | "center_admin"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["super_admin", "center_admin"],
    },
  },
} as const
