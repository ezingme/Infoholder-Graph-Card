import { GraphData, NodeType, RelationshipType } from './types';

export const INITIAL_GRAPH_DATA: GraphData = {
  nodes: [
    { 
      id: 'u1', 
      label: 'You (Alex)', 
      type: NodeType.PERSON, 
      image: 'https://picsum.photos/id/64/200/200', 
      properties: { role: 'VP Sales', email: 'alex@infograph.io', location: 'San Francisco, CA' } 
    },
    { 
      id: 'p1', 
      label: 'Sarah Jenkins', 
      type: NodeType.PERSON, 
      image: 'https://picsum.photos/id/65/200/200', 
      properties: { 
        role: 'CTO', 
        email: 'sarah@techcorp.io', 
        phone: '+1 (555) 019-2834',
        location: 'Austin, TX',
        linkedin: 'linkedin.com/in/sarahjenkins-demo',
        notes: 'Interested in our AI integration. Loves hiking.'
      },
      timeline: [
        { id: 't1', date: '2024-01-09', title: 'Met at CES 2024', type: 'scan', description: 'Scanned business card at the TechCorp booth.', contextNodeId: 'e1' },
        { id: 't2', date: '2024-01-15', title: 'Follow-up Email', type: 'email', description: 'Sent pitch deck regarding Graph API.' },
        { id: 't3', date: '2024-02-01', title: 'Coffee Chat', type: 'meeting', description: 'Discussed Q3 roadmap and partnership opportunities.', contextNodeId: 'l2' }
      ]
    },
    { 
      id: 'p2', 
      label: 'David Chen', 
      type: NodeType.PERSON, 
      image: 'https://picsum.photos/id/91/200/200', 
      properties: { role: 'Product Lead', email: 'david@techcorp.io' },
      timeline: [
        { id: 't4', date: '2023-11-20', title: 'Intro via Sarah', type: 'meeting', description: 'Brief intro call.' }
      ]
    },
    { id: 'p3', label: 'Emily Ross', type: NodeType.PERSON, image: 'https://picsum.photos/id/129/200/200', properties: { role: 'Investor' } },
    { id: 'o1', label: 'TechCorp', type: NodeType.ORGANIZATION, image: 'https://picsum.photos/id/1/200/200', properties: { description: 'Enterprise AI Solutions' } },
    { id: 'o2', label: 'Venture Capital Partners', type: NodeType.ORGANIZATION, image: 'https://picsum.photos/id/2/200/200' },
    { id: 'e1', label: 'CES 2024', type: NodeType.EVENT, properties: { date: '2024-01-09', description: 'Consumer Electronics Show' } },
    { id: 'e2', label: 'TechCrunch Disrupt', type: NodeType.EVENT, properties: { date: '2023-09-19' } },
    { id: 'l1', label: 'Las Vegas', type: NodeType.LOCATION },
    { id: 'l2', label: 'San Francisco', type: NodeType.LOCATION },
    { id: 's1', label: 'Artificial Intelligence', type: NodeType.SKILL },
    { id: 's2', label: 'SaaS Sales', type: NodeType.SKILL },
    { id: 's3', label: 'Cloud Infrastructure', type: NodeType.SKILL },
  ],
  links: [
    { source: 'u1', target: 'o1', type: RelationshipType.CONNECTED_TO, strength: 0.5 },
    { source: 'p1', target: 'o1', type: RelationshipType.WORKS_AT, strength: 1.0 },
    { source: 'p2', target: 'o1', type: RelationshipType.WORKS_AT, strength: 0.9 },
    { source: 'u1', target: 'p1', type: RelationshipType.MET_AT, strength: 0.8 },
    { source: 'p1', target: 'e1', type: RelationshipType.MET_AT, strength: 0.6 }, // Sarah was at CES
    { source: 'u1', target: 'e1', type: RelationshipType.MET_AT, strength: 0.7 }, // You were at CES
    { source: 'e1', target: 'l1', type: RelationshipType.LOCATED_AT, strength: 1.0 },
    { source: 'p3', target: 'o2', type: RelationshipType.WORKS_AT, strength: 1.0 },
    { source: 'p3', target: 'e2', type: RelationshipType.MET_AT, strength: 0.5 },
    { source: 'u1', target: 's2', type: RelationshipType.HAS_SKILL, strength: 1.0 },
    { source: 'p1', target: 's1', type: RelationshipType.HAS_SKILL, strength: 0.9 },
    { source: 'p2', target: 's1', type: RelationshipType.HAS_SKILL, strength: 0.8 },
    { source: 'p1', target: 's3', type: RelationshipType.HAS_SKILL, strength: 0.7 },
    { source: 'p1', target: 'p2', type: RelationshipType.CONNECTED_TO, strength: 0.9 }, // Colleagues
  ]
};

export const MOCK_INSIGHTS = [
  { id: 'i1', type: 'opportunity', title: 'Warm Introduction', description: 'Sarah Jenkins can introduce you to the new VP at TechCorp.', relatedNodeId: 'p1' },
  { id: 'i2', type: 'warning', title: 'Fading Connection', description: 'You haven\'t spoken to David Chen in 60 days.', relatedNodeId: 'p2' },
  { id: 'i3', type: 'info', title: 'Upcoming Event', description: '3 connections are attending SXSW next week.', relatedNodeId: 'e1' },
] as const;