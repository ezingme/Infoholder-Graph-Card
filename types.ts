export enum NodeType {
  PERSON = 'PERSON',
  ORGANIZATION = 'ORGANIZATION',
  EVENT = 'EVENT',
  LOCATION = 'LOCATION',
  SKILL = 'SKILL',
  INTERACTION = 'INTERACTION',
  TOPIC = 'TOPIC',
}

export enum RelationshipType {
  MET_AT = 'MET_AT',
  WORKS_AT = 'WORKS_AT',
  INTRODUCED_BY = 'INTRODUCED_BY',
  HAS_SKILL = 'HAS_SKILL',
  LOCATED_AT = 'LOCATED_AT',
  CONNECTED_TO = 'CONNECTED_TO',
  INTERACTED_WITH = 'INTERACTED_WITH',
}

export interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  type: 'meeting' | 'email' | 'call' | 'note' | 'scan';
  description?: string;
  contextNodeId?: string; // e.g., Event ID
}

export interface GraphNode {
  id: string;
  label: string;
  type: NodeType;
  image?: string;
  properties?: {
    role?: string;
    company?: string;
    description?: string;
    date?: string;
    email?: string;
    phone?: string;
    location?: string;
    linkedin?: string;
    notes?: string;
  };
  timeline?: TimelineEvent[];
  // D3 simulation properties
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface GraphLink {
  source: string | GraphNode; // ID or Node object (after d3 parsing)
  target: string | GraphNode;
  type: RelationshipType;
  strength: number; // 0.1 to 1.0
}

export interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

export interface Insight {
  id: string;
  type: 'opportunity' | 'warning' | 'info';
  title: string;
  description: string;
  relatedNodeId?: string;
}

export interface ViewState {
  view: 'dashboard' | 'graph' | 'scan' | 'profile';
  selectedNodeId?: string;
}