export interface Component {
  id: string;
  name: string;
  problem: string;
  solution: string;
  problem_solution_statement?: string;
  what_analysis?: string;
  how_analysis?: string;
  prior_art_notes?: string;
  embodiment_details?: string;
  created_at: string;
  updated_at: string;
}

export interface ComponentCreate {
  name: string;
  problem: string;
  solution: string;
  prior_art_notes?: string;
  embodiment_details?: string;
}

export interface Invention {
  id: string;
  name: string;
  hashtags: string[];
  component_ids: string[];
  component_relationships?: Record<string, unknown>;
  master_problem_solution_statement?: string;
  inventive_departure?: string;
  fallback_hierarchy?: Record<string, unknown>;
  status: "draft" | "generating" | "review" | "finalized";
  created_at: string;
  updated_at: string;
}

export interface InventionCreate {
  name: string;
  hashtags: string[];
  component_ids: string[];
  component_relationships?: Record<string, unknown>;
}

export interface Application {
  id: string;
  invention_id: string;
  title?: string;
  background?: string;
  summary?: string;
  detailed_description?: string;
  claims_json?: Record<string, unknown>;
  abstract?: string;
  brief_description_of_drawings?: string;
  generation_log?: Record<string, unknown>;
  validation_report?: Record<string, unknown>;
  generation_step: number;
  status: "generating" | "draft" | "reviewed" | "exported" | "error";
  created_at: string;
  updated_at: string;
}

export interface GenerationStatus {
  application_id: string;
  status: string;
  generation_step: number;
  total_steps: number;
  current_step_name: string;
  steps_completed: Array<{ step: number; name: string }>;
}

export interface Claim {
  id: string;
  application_id: string;
  claim_number: number;
  claim_type: "omnibus" | "independent" | "dependent";
  statutory_class: "omnibus" | "apparatus" | "method" | "system" | "composition" | "crm";
  parent_claim_id?: string;
  claim_text: string;
  slusky_basis?: string;
  planned_retreat_level: number;
  validation_flags?: Record<string, unknown>;
  created_at: string;
}

export interface ClaimTreeNode extends Claim {
  children: ClaimTreeNode[];
}

export interface Figure {
  id: string;
  application_id: string;
  figure_number: number;
  figure_type: string;
  description?: string;
  nano_banana_prompt?: string;
  image_path?: string;
  callouts?: Array<{ number: string; name: string; description: string }>;
  created_at: string;
  updated_at: string;
}

export interface ValidationIssue {
  claim_number?: number;
  severity: "critical" | "warning" | "suggestion";
  category: string;
  location: string;
  slusky_principle: string;
  description: string;
  suggested_fix: string;
}

export interface ValidationReport {
  issues: ValidationIssue[];
  summary: {
    total_issues: number;
    critical_count: number;
    warning_count: number;
    suggestion_count: number;
    overall_assessment: "pass" | "needs_revision" | "critical_issues";
    has_critical_issues: boolean;
  };
}
