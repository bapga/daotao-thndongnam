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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      academic_years: {
        Row: {
          end_date: string
          id: string
          is_current: boolean | null
          name: string
          start_date: string
        }
        Insert: {
          end_date: string
          id?: string
          is_current?: boolean | null
          name: string
          start_date: string
        }
        Update: {
          end_date?: string
          id?: string
          is_current?: boolean | null
          name?: string
          start_date?: string
        }
        Relationships: []
      }
      ai_audit_logs: {
        Row: {
          action: string
          agent_code: string | null
          conversation_id: string | null
          created_at: string | null
          data_scope: Json | null
          id: string
          outcome: string
          user_id: string | null
        }
        Insert: {
          action: string
          agent_code?: string | null
          conversation_id?: string | null
          created_at?: string | null
          data_scope?: Json | null
          id?: string
          outcome: string
          user_id?: string | null
        }
        Update: {
          action?: string
          agent_code?: string | null
          conversation_id?: string | null
          created_at?: string | null
          data_scope?: Json | null
          id?: string
          outcome?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_audit_logs_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "ai_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_audit_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_conversations: {
        Row: {
          created_at: string | null
          id: string
          title: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          title?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          title?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_conversations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_messages: {
        Row: {
          agent_code: string | null
          content: string
          conversation_id: string | null
          created_at: string | null
          evidence: Json | null
          id: string
          role: string | null
        }
        Insert: {
          agent_code?: string | null
          content: string
          conversation_id?: string | null
          created_at?: string | null
          evidence?: Json | null
          id?: string
          role?: string | null
        }
        Update: {
          agent_code?: string | null
          content?: string
          conversation_id?: string | null
          created_at?: string | null
          evidence?: Json | null
          id?: string
          role?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "ai_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_tasks: {
        Row: {
          agent_code: string
          completed_at: string | null
          conversation_id: string | null
          created_at: string | null
          id: string
          input: Json | null
          requested_by: string | null
          result: Json | null
          status: string | null
          task_type: string
        }
        Insert: {
          agent_code: string
          completed_at?: string | null
          conversation_id?: string | null
          created_at?: string | null
          id?: string
          input?: Json | null
          requested_by?: string | null
          result?: Json | null
          status?: string | null
          task_type: string
        }
        Update: {
          agent_code?: string
          completed_at?: string | null
          conversation_id?: string | null
          created_at?: string | null
          id?: string
          input?: Json | null
          requested_by?: string | null
          result?: Json | null
          status?: string | null
          task_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_tasks_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "ai_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_tasks_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_types: {
        Row: {
          code: string
          default_weight: number | null
          id: string
          is_active: boolean | null
          name: string
        }
        Insert: {
          code: string
          default_weight?: number | null
          id?: string
          is_active?: boolean | null
          name: string
        }
        Update: {
          code?: string
          default_weight?: number | null
          id?: string
          is_active?: boolean | null
          name?: string
        }
        Relationships: []
      }
      assessments: {
        Row: {
          assessment_date: string | null
          assessment_type_id: string | null
          class_id: string | null
          id: string
          max_score: number | null
          module_id: string | null
          name: string
          semester_id: string | null
          subject_id: string | null
          weight: number | null
        }
        Insert: {
          assessment_date?: string | null
          assessment_type_id?: string | null
          class_id?: string | null
          id?: string
          max_score?: number | null
          module_id?: string | null
          name: string
          semester_id?: string | null
          subject_id?: string | null
          weight?: number | null
        }
        Update: {
          assessment_date?: string | null
          assessment_type_id?: string | null
          class_id?: string | null
          id?: string
          max_score?: number | null
          module_id?: string | null
          name?: string
          semester_id?: string | null
          subject_id?: string | null
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "assessments_assessment_type_id_fkey"
            columns: ["assessment_type_id"]
            isOneToOne: false
            referencedRelation: "assessment_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessments_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "class_training_progress"
            referencedColumns: ["class_id"]
          },
          {
            foreignKeyName: "assessments_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessments_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "v_class_module_progress"
            referencedColumns: ["class_id"]
          },
          {
            foreignKeyName: "assessments_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessments_semester_id_fkey"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semesters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessments_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          changed_at: string | null
          changed_by: string | null
          id: string
          new_data: Json | null
          old_data: Json | null
          operation: string
          record_id: string | null
          table_name: string
        }
        Insert: {
          changed_at?: string | null
          changed_by?: string | null
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          operation: string
          record_id?: string | null
          table_name: string
        }
        Update: {
          changed_at?: string | null
          changed_by?: string | null
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          operation?: string
          record_id?: string | null
          table_name?: string
        }
        Relationships: []
      }
      class_teacher_assignments: {
        Row: {
          class_id: string | null
          id: string
          subject_id: string | null
          teacher_id: string | null
        }
        Insert: {
          class_id?: string | null
          id?: string
          subject_id?: string | null
          teacher_id?: string | null
        }
        Update: {
          class_id?: string | null
          id?: string
          subject_id?: string | null
          teacher_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "class_teacher_assignments_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "class_training_progress"
            referencedColumns: ["class_id"]
          },
          {
            foreignKeyName: "class_teacher_assignments_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_teacher_assignments_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "v_class_module_progress"
            referencedColumns: ["class_id"]
          },
          {
            foreignKeyName: "class_teacher_assignments_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_teacher_assignments_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_teacher_assignments_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "v_teacher_weekly_workload"
            referencedColumns: ["teacher_id"]
          },
        ]
      }
      classes: {
        Row: {
          academic_year_id: string | null
          class_code: string
          course_id: string | null
          end_date: string | null
          homeroom_teacher_id: string | null
          id: string
          name: string
          occupation_id: string | null
          start_date: string | null
          status: string | null
        }
        Insert: {
          academic_year_id?: string | null
          class_code: string
          course_id?: string | null
          end_date?: string | null
          homeroom_teacher_id?: string | null
          id?: string
          name: string
          occupation_id?: string | null
          start_date?: string | null
          status?: string | null
        }
        Update: {
          academic_year_id?: string | null
          class_code?: string
          course_id?: string | null
          end_date?: string | null
          homeroom_teacher_id?: string | null
          id?: string
          name?: string
          occupation_id?: string | null
          start_date?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "classes_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "classes_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "classes_homeroom_teacher_id_fkey"
            columns: ["homeroom_teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "classes_homeroom_teacher_id_fkey"
            columns: ["homeroom_teacher_id"]
            isOneToOne: false
            referencedRelation: "v_teacher_weekly_workload"
            referencedColumns: ["teacher_id"]
          },
          {
            foreignKeyName: "classes_occupation_id_fkey"
            columns: ["occupation_id"]
            isOneToOne: false
            referencedRelation: "occupations"
            referencedColumns: ["id"]
          },
        ]
      }
      classrooms: {
        Row: {
          capacity: number | null
          code: string
          id: string
          is_active: boolean | null
          name: string
          room_type: string | null
        }
        Insert: {
          capacity?: number | null
          code: string
          id?: string
          is_active?: boolean | null
          name: string
          room_type?: string | null
        }
        Update: {
          capacity?: number | null
          code?: string
          id?: string
          is_active?: boolean | null
          name?: string
          room_type?: string | null
        }
        Relationships: []
      }
      courses: {
        Row: {
          academic_year_id: string | null
          admission_year: number | null
          code: string
          end_date: string | null
          id: string
          is_active: boolean | null
          name: string
          start_date: string | null
        }
        Insert: {
          academic_year_id?: string | null
          admission_year?: number | null
          code: string
          end_date?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          start_date?: string | null
        }
        Update: {
          academic_year_id?: string | null
          admission_year?: number | null
          code?: string
          end_date?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          start_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "courses_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
        ]
      }
      data_import_batches: {
        Row: {
          created_at: string
          file_name: string
          id: string
          imported_count: number
          notes: string | null
          row_count: number
          sheet_name: string | null
          status: string
          target_table: string
          uploaded_by: string
        }
        Insert: {
          created_at?: string
          file_name: string
          id?: string
          imported_count?: number
          notes?: string | null
          row_count?: number
          sheet_name?: string | null
          status?: string
          target_table: string
          uploaded_by: string
        }
        Update: {
          created_at?: string
          file_name?: string
          id?: string
          imported_count?: number
          notes?: string | null
          row_count?: number
          sheet_name?: string | null
          status?: string
          target_table?: string
          uploaded_by?: string
        }
        Relationships: []
      }
      data_import_rows: {
        Row: {
          batch_id: string
          created_at: string
          id: string
          normalized_data: Json | null
          raw_data: Json
          row_number: number
          status: string
          validation_errors: Json
        }
        Insert: {
          batch_id: string
          created_at?: string
          id?: string
          normalized_data?: Json | null
          raw_data: Json
          row_number: number
          status?: string
          validation_errors?: Json
        }
        Update: {
          batch_id?: string
          created_at?: string
          id?: string
          normalized_data?: Json | null
          raw_data?: Json
          row_number?: number
          status?: string
          validation_errors?: Json
        }
        Relationships: [
          {
            foreignKeyName: "data_import_rows_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "data_import_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          code: string
          id: string
          is_active: boolean | null
          name: string
        }
        Insert: {
          code: string
          id?: string
          is_active?: boolean | null
          name: string
        }
        Update: {
          code?: string
          id?: string
          is_active?: boolean | null
          name?: string
        }
        Relationships: []
      }
      grade_history: {
        Row: {
          changed_at: string | null
          changed_by: string | null
          grade_id: string | null
          id: string
          new_comment: string | null
          new_score: number | null
          old_comment: string | null
          old_score: number | null
          reason: string | null
        }
        Insert: {
          changed_at?: string | null
          changed_by?: string | null
          grade_id?: string | null
          id?: string
          new_comment?: string | null
          new_score?: number | null
          old_comment?: string | null
          old_score?: number | null
          reason?: string | null
        }
        Update: {
          changed_at?: string | null
          changed_by?: string | null
          grade_id?: string | null
          id?: string
          new_comment?: string | null
          new_score?: number | null
          old_comment?: string | null
          old_score?: number | null
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "grade_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "grade_history_grade_id_fkey"
            columns: ["grade_id"]
            isOneToOne: false
            referencedRelation: "student_grades"
            referencedColumns: ["id"]
          },
        ]
      }
      grade_scales: {
        Row: {
          config: Json
          effective_from: string | null
          id: string
          is_active: boolean | null
          name: string
        }
        Insert: {
          config?: Json
          effective_from?: string | null
          id?: string
          is_active?: boolean | null
          name: string
        }
        Update: {
          config?: Json
          effective_from?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
        }
        Relationships: []
      }
      modules: {
        Row: {
          id: string
          is_active: boolean | null
          module_code: string
          name: string
          subject_id: string | null
        }
        Insert: {
          id?: string
          is_active?: boolean | null
          module_code: string
          name: string
          subject_id?: string | null
        }
        Update: {
          id?: string
          is_active?: boolean | null
          module_code?: string
          name?: string
          subject_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "modules_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      occupations: {
        Row: {
          code: string | null
          description: string | null
          id: string
          is_active: boolean | null
          name: string
        }
        Insert: {
          code?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
        }
        Update: {
          code?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string
          id: string
          is_active: boolean
          phone: string | null
          teacher_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name: string
          id: string
          is_active?: boolean
          phone?: string | null
          teacher_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          is_active?: boolean
          phone?: string | null
          teacher_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_teacher_fk"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_teacher_fk"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "v_teacher_weekly_workload"
            referencedColumns: ["teacher_id"]
          },
        ]
      }
      report_history: {
        Row: {
          created_at: string | null
          id: string
          output_format: string | null
          parameters: Json | null
          report_id: string | null
          requested_by: string | null
          storage_path: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          output_format?: string | null
          parameters?: Json | null
          report_id?: string | null
          requested_by?: string | null
          storage_path?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          output_format?: string | null
          parameters?: Json | null
          report_id?: string | null
          requested_by?: string | null
          storage_path?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "report_history_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_history_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          code: string
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          report_type: string
        }
        Insert: {
          code: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          report_type: string
        }
        Update: {
          code?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          report_type?: string
        }
        Relationships: []
      }
      roles: {
        Row: {
          code: string
          description: string | null
          id: string
          name: string
        }
        Insert: {
          code: string
          description?: string | null
          id?: string
          name: string
        }
        Update: {
          code?: string
          description?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      semesters: {
        Row: {
          academic_year_id: string | null
          end_date: string
          id: string
          name: string
          start_date: string
        }
        Insert: {
          academic_year_id?: string | null
          end_date: string
          id?: string
          name: string
          start_date: string
        }
        Update: {
          academic_year_id?: string | null
          end_date?: string
          id?: string
          name?: string
          start_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "semesters_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
        ]
      }
      student_class_history: {
        Row: {
          changed_at: string | null
          changed_by: string | null
          from_class_id: string | null
          id: string
          reason: string | null
          student_id: string | null
          to_class_id: string | null
        }
        Insert: {
          changed_at?: string | null
          changed_by?: string | null
          from_class_id?: string | null
          id?: string
          reason?: string | null
          student_id?: string | null
          to_class_id?: string | null
        }
        Update: {
          changed_at?: string | null
          changed_by?: string | null
          from_class_id?: string | null
          id?: string
          reason?: string | null
          student_id?: string | null
          to_class_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_class_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_class_history_from_class_id_fkey"
            columns: ["from_class_id"]
            isOneToOne: false
            referencedRelation: "class_training_progress"
            referencedColumns: ["class_id"]
          },
          {
            foreignKeyName: "student_class_history_from_class_id_fkey"
            columns: ["from_class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_class_history_from_class_id_fkey"
            columns: ["from_class_id"]
            isOneToOne: false
            referencedRelation: "v_class_module_progress"
            referencedColumns: ["class_id"]
          },
          {
            foreignKeyName: "student_class_history_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_class_history_to_class_id_fkey"
            columns: ["to_class_id"]
            isOneToOne: false
            referencedRelation: "class_training_progress"
            referencedColumns: ["class_id"]
          },
          {
            foreignKeyName: "student_class_history_to_class_id_fkey"
            columns: ["to_class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_class_history_to_class_id_fkey"
            columns: ["to_class_id"]
            isOneToOne: false
            referencedRelation: "v_class_module_progress"
            referencedColumns: ["class_id"]
          },
        ]
      }
      student_grades: {
        Row: {
          assessment_id: string | null
          comment: string | null
          entered_by: string | null
          id: string
          score: number | null
          student_id: string | null
          updated_at: string | null
        }
        Insert: {
          assessment_id?: string | null
          comment?: string | null
          entered_by?: string | null
          id?: string
          score?: number | null
          student_id?: string | null
          updated_at?: string | null
        }
        Update: {
          assessment_id?: string | null
          comment?: string | null
          entered_by?: string | null
          id?: string
          score?: number | null
          student_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_grades_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_grades_entered_by_fkey"
            columns: ["entered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_grades_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_status_history: {
        Row: {
          changed_at: string | null
          changed_by: string | null
          id: string
          new_status: string
          old_status: string | null
          reason: string | null
          student_id: string | null
        }
        Insert: {
          changed_at?: string | null
          changed_by?: string | null
          id?: string
          new_status: string
          old_status?: string | null
          reason?: string | null
          student_id?: string | null
        }
        Update: {
          changed_at?: string | null
          changed_by?: string | null
          id?: string
          new_status?: string
          old_status?: string | null
          reason?: string | null
          student_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_status_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_status_history_student_id_fkey"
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
          admission_date: string | null
          class_id: string | null
          course_id: string | null
          created_at: string | null
          date_of_birth: string | null
          email: string | null
          full_name: string
          gender: string | null
          id: string
          notes: string | null
          occupation_id: string | null
          phone: string | null
          status: string | null
          student_code: string
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          admission_date?: string | null
          class_id?: string | null
          course_id?: string | null
          created_at?: string | null
          date_of_birth?: string | null
          email?: string | null
          full_name: string
          gender?: string | null
          id?: string
          notes?: string | null
          occupation_id?: string | null
          phone?: string | null
          status?: string | null
          student_code: string
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          admission_date?: string | null
          class_id?: string | null
          course_id?: string | null
          created_at?: string | null
          date_of_birth?: string | null
          email?: string | null
          full_name?: string
          gender?: string | null
          id?: string
          notes?: string | null
          occupation_id?: string | null
          phone?: string | null
          status?: string | null
          student_code?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "students_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "class_training_progress"
            referencedColumns: ["class_id"]
          },
          {
            foreignKeyName: "students_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "students_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "v_class_module_progress"
            referencedColumns: ["class_id"]
          },
          {
            foreignKeyName: "students_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "students_occupation_id_fkey"
            columns: ["occupation_id"]
            isOneToOne: false
            referencedRelation: "occupations"
            referencedColumns: ["id"]
          },
        ]
      }
      subjects: {
        Row: {
          id: string
          is_active: boolean | null
          name: string
          subject_code: string
          subject_type: string | null
        }
        Insert: {
          id?: string
          is_active?: boolean | null
          name: string
          subject_code: string
          subject_type?: string | null
        }
        Update: {
          id?: string
          is_active?: boolean | null
          name?: string
          subject_code?: string
          subject_type?: string | null
        }
        Relationships: []
      }
      teachers: {
        Row: {
          created_at: string
          department_id: string | null
          email: string | null
          employment_status: string | null
          full_name: string
          id: string
          phone: string | null
          standard_hours_per_week: number | null
          teacher_code: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          department_id?: string | null
          email?: string | null
          employment_status?: string | null
          full_name: string
          id?: string
          phone?: string | null
          standard_hours_per_week?: number | null
          teacher_code: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          department_id?: string | null
          email?: string | null
          employment_status?: string | null
          full_name?: string
          id?: string
          phone?: string | null
          standard_hours_per_week?: number | null
          teacher_code?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "teachers_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      teaching_records: {
        Row: {
          actual_hours: number
          class_id: string | null
          created_at: string | null
          id: string
          module_id: string | null
          note: string | null
          schedule_id: string | null
          subject_id: string | null
          taught_on: string
          teacher_id: string | null
          verification_status: string | null
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          actual_hours: number
          class_id?: string | null
          created_at?: string | null
          id?: string
          module_id?: string | null
          note?: string | null
          schedule_id?: string | null
          subject_id?: string | null
          taught_on: string
          teacher_id?: string | null
          verification_status?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          actual_hours?: number
          class_id?: string | null
          created_at?: string | null
          id?: string
          module_id?: string | null
          note?: string | null
          schedule_id?: string | null
          subject_id?: string | null
          taught_on?: string
          teacher_id?: string | null
          verification_status?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "teaching_records_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "class_training_progress"
            referencedColumns: ["class_id"]
          },
          {
            foreignKeyName: "teaching_records_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teaching_records_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "v_class_module_progress"
            referencedColumns: ["class_id"]
          },
          {
            foreignKeyName: "teaching_records_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teaching_records_schedule_id_fkey"
            columns: ["schedule_id"]
            isOneToOne: false
            referencedRelation: "teaching_schedules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teaching_records_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teaching_records_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teaching_records_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "v_teacher_weekly_workload"
            referencedColumns: ["teacher_id"]
          },
          {
            foreignKeyName: "teaching_records_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      teaching_schedules: {
        Row: {
          class_id: string | null
          classroom_id: string | null
          id: string
          module_id: string | null
          period_end: number
          period_start: number
          planned_hours: number | null
          semester_id: string | null
          status: string | null
          subject_id: string | null
          teacher_id: string | null
          teaching_date: string
        }
        Insert: {
          class_id?: string | null
          classroom_id?: string | null
          id?: string
          module_id?: string | null
          period_end: number
          period_start: number
          planned_hours?: number | null
          semester_id?: string | null
          status?: string | null
          subject_id?: string | null
          teacher_id?: string | null
          teaching_date: string
        }
        Update: {
          class_id?: string | null
          classroom_id?: string | null
          id?: string
          module_id?: string | null
          period_end?: number
          period_start?: number
          planned_hours?: number | null
          semester_id?: string | null
          status?: string | null
          subject_id?: string | null
          teacher_id?: string | null
          teaching_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "teaching_schedules_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "class_training_progress"
            referencedColumns: ["class_id"]
          },
          {
            foreignKeyName: "teaching_schedules_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teaching_schedules_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "v_class_module_progress"
            referencedColumns: ["class_id"]
          },
          {
            foreignKeyName: "teaching_schedules_classroom_id_fkey"
            columns: ["classroom_id"]
            isOneToOne: false
            referencedRelation: "classrooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teaching_schedules_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teaching_schedules_semester_id_fkey"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semesters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teaching_schedules_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teaching_schedules_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teaching_schedules_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "v_teacher_weekly_workload"
            referencedColumns: ["teacher_id"]
          },
        ]
      }
      training_program_items: {
        Row: {
          id: string
          item_name: string
          module_id: string | null
          practice_hours: number | null
          program_id: string | null
          sequence_no: number
          subject_id: string | null
          theory_hours: number | null
          total_hours: number | null
        }
        Insert: {
          id?: string
          item_name: string
          module_id?: string | null
          practice_hours?: number | null
          program_id?: string | null
          sequence_no: number
          subject_id?: string | null
          theory_hours?: number | null
          total_hours?: number | null
        }
        Update: {
          id?: string
          item_name?: string
          module_id?: string | null
          practice_hours?: number | null
          program_id?: string | null
          sequence_no?: number
          subject_id?: string | null
          theory_hours?: number | null
          total_hours?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "training_program_items_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_program_items_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "class_training_progress"
            referencedColumns: ["program_id"]
          },
          {
            foreignKeyName: "training_program_items_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "training_programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_program_items_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "v_class_module_progress"
            referencedColumns: ["program_id"]
          },
          {
            foreignKeyName: "training_program_items_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "v_training_program_details"
            referencedColumns: ["program_id"]
          },
          {
            foreignKeyName: "training_program_items_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      training_programs: {
        Row: {
          course_id: string | null
          id: string
          is_active: boolean | null
          name: string
          occupation_id: string | null
          total_hours: number | null
          version: string | null
        }
        Insert: {
          course_id?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          occupation_id?: string | null
          total_hours?: number | null
          version?: string | null
        }
        Update: {
          course_id?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          occupation_id?: string | null
          total_hours?: number | null
          version?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "training_programs_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_programs_occupation_id_fkey"
            columns: ["occupation_id"]
            isOneToOne: false
            referencedRelation: "occupations"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          assigned_at: string | null
          assigned_by: string | null
          role_id: string
          user_id: string
        }
        Insert: {
          assigned_at?: string | null
          assigned_by?: string | null
          role_id: string
          user_id: string
        }
        Update: {
          assigned_at?: string | null
          assigned_by?: string | null
          role_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      class_training_progress: {
        Row: {
          class_code: string | null
          class_id: string | null
          class_name: string | null
          completed_hours: number | null
          planned_hours: number | null
          program_id: string | null
          program_name: string | null
          remaining_hours: number | null
        }
        Relationships: []
      }
      student_subject_results: {
        Row: {
          class_id: string | null
          final_exam_score: number | null
          final_subject_score: number | null
          ktdk_count: number | null
          ktdk_total: number | null
          kttx_count: number | null
          kttx_total: number | null
          module_id: string | null
          student_id: string | null
          subject_id: string | null
          test_average: number | null
        }
        Relationships: [
          {
            foreignKeyName: "assessments_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "class_training_progress"
            referencedColumns: ["class_id"]
          },
          {
            foreignKeyName: "assessments_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessments_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "v_class_module_progress"
            referencedColumns: ["class_id"]
          },
          {
            foreignKeyName: "assessments_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessments_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_grades_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      v_class_module_progress: {
        Row: {
          class_code: string | null
          class_id: string | null
          class_name: string | null
          completed_hours: number | null
          completion_percent: number | null
          item_name: string | null
          module_id: string | null
          module_name: string | null
          program_id: string | null
          program_item_id: string | null
          program_name: string | null
          remaining_hours: number | null
          required_hours: number | null
          scheduled_hours: number | null
          sequence_no: number | null
          subject_id: string | null
          subject_name: string | null
        }
        Relationships: [
          {
            foreignKeyName: "training_program_items_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_program_items_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      v_teacher_weekly_workload: {
        Row: {
          department_id: string | null
          full_name: string | null
          norm_completion_percent: number | null
          norm_variance_hours: number | null
          planned_hours: number | null
          scheduled_sessions: number | null
          standard_hours_per_week: number | null
          teacher_code: string | null
          teacher_id: string | null
          verified_hours: number | null
          verified_records: number | null
          week_start: string | null
        }
        Relationships: [
          {
            foreignKeyName: "teachers_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      v_teaching_assignments: {
        Row: {
          class_code: string | null
          class_id: string | null
          class_name: string | null
          first_scheduled_date: string | null
          last_scheduled_date: string | null
          module_code: string | null
          module_id: string | null
          module_name: string | null
          planned_hours: number | null
          scheduled_sessions: number | null
          subject_code: string | null
          subject_id: string | null
          subject_name: string | null
          teacher_code: string | null
          teacher_id: string | null
          teacher_name: string | null
        }
        Relationships: [
          {
            foreignKeyName: "teaching_schedules_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "class_training_progress"
            referencedColumns: ["class_id"]
          },
          {
            foreignKeyName: "teaching_schedules_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teaching_schedules_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "v_class_module_progress"
            referencedColumns: ["class_id"]
          },
          {
            foreignKeyName: "teaching_schedules_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teaching_schedules_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teaching_schedules_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teaching_schedules_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "v_teacher_weekly_workload"
            referencedColumns: ["teacher_id"]
          },
        ]
      }
      v_training_program_details: {
        Row: {
          course_id: string | null
          is_active: boolean | null
          item_name: string | null
          module_code: string | null
          module_id: string | null
          module_name: string | null
          occupation_id: string | null
          practice_hours: number | null
          program_id: string | null
          program_item_id: string | null
          program_name: string | null
          sequence_no: number | null
          subject_code: string | null
          subject_id: string | null
          subject_name: string | null
          theory_hours: number | null
          total_hours: number | null
          version: string | null
        }
        Relationships: [
          {
            foreignKeyName: "training_program_items_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_program_items_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_programs_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_programs_occupation_id_fkey"
            columns: ["occupation_id"]
            isOneToOne: false
            referencedRelation: "occupations"
            referencedColumns: ["id"]
          },
        ]
      }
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
    Enums: {},
  },
} as const
