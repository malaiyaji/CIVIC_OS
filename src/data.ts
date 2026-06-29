import { CaseReport, FieldWorker, ActivityLog, StickyNote } from './types';

export const INITIAL_REPORTS: CaseReport[] = [
  {
    id: 'CIV-REP-892',
    type: 'Water',
    description: 'Severe water leakage detected at the intersection of 5th and Oak. Water is bubbling through pavement cracks and causing a drop in local water pressure.',
    location: 'Intersection of 5th and Oak',
    latitude: 42.3615,
    longitude: -71.0592,
    status: 'Pending',
    priority: 'High',
    images: [],
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    assignedWorkerId: null,
    filedBy: 'R. Miller',
    lastUpdate: '2h ago',
    surveyorNotes: 'SURVEYOR\'S NOTES:\nLAT: 42.3615° N\nLON: 71.0592° W\nDATUM: WGS-84'
  },
  {
    id: 'CIV-REP-441',
    type: 'Infra',
    description: 'Significant road damage and deep pothole causing traffic delays on main highway bypass near junction 3. Tires could easily pop on this.',
    location: 'Main Highway Bypass, Junction 3',
    latitude: 42.3598,
    longitude: -71.0575,
    status: 'Under Review',
    priority: 'Medium',
    images: [],
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    assignedWorkerId: null,
    filedBy: 'S. Chen',
    lastUpdate: '1d ago',
    surveyorNotes: 'SURVEYOR\'S NOTES:\nLAT: 42.3598° N\nLON: 71.0575° W\nDATUM: WGS-84'
  },
  {
    id: 'CIV-REP-102',
    type: 'Sewage',
    description: 'Commercial construction waste found dumped in public park area behind the recreational center. Cleanup crew required.',
    location: 'Northside Recreational Park',
    latitude: 42.3601,
    longitude: -71.0589,
    status: 'Resolved',
    priority: 'Low',
    images: [],
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    assignedWorkerId: 'CIV-WRK-105',
    filedBy: 'ANON-09',
    lastUpdate: '3d ago',
    surveyorNotes: 'SURVEYOR\'S NOTES:\nLAT: 42.3601° N\nLON: 71.0589° W\nDATUM: WGS-84',
    verificationProof: 'Debris removed and transported to central municipal landfill. Area cleared.',
    verificationNotes: 'Debris removed and transported to central municipal landfill.'
  },
  {
    id: 'CIV-REP-926',
    type: 'Infra',
    description: 'Proposed structural modifications to the heritage site at 104 Willow St. require immediate review. Initial assessment shows compliance with code 44-A but pending historical society variance.',
    location: '104 Willow St, Sector G',
    latitude: 42.3605,
    longitude: -71.0601,
    status: 'Assigned',
    priority: 'High',
    images: [],
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
    assignedWorkerId: 'CIV-WRK-402',
    filedBy: 'Elena V. Rostova',
    lastUpdate: '4h ago',
    surveyorNotes: 'SURVEYOR\'S NOTES:\nLAT: 42.3605° N\nLON: 71.0601° W\nDATUM: WGS-84'
  }
];

export const INITIAL_WORKERS: FieldWorker[] = [
  {
    id: 'CIV-WRK-402',
    name: 'Arjun Sharma',
    status: 'Active Duty',
    station: 'Station 09'
  },
  {
    id: 'CIV-WRK-105',
    name: 'Priya Patel',
    status: 'Active Duty',
    station: 'Station 04'
  },
  {
    id: 'CIV-WRK-303',
    name: 'Karan Malhotra',
    status: 'Active Duty',
    station: 'Station 02'
  }
];

export const INITIAL_LOGS: ActivityLog[] = [
  {
    id: 'CIV-LOG-001',
    timestamp: '08:42',
    operator: 'Operator 71-B',
    action: 'FILED COMPLAINT',
    details: 'New water leakage reported at 5th and Oak (#WR-892)',
    referenceId: 'CIV-REP-892'
  },
  {
    id: 'CIV-LOG-002',
    timestamp: '09:15',
    operator: 'Admin Archive',
    action: 'ZONING FILE GENERATED',
    details: 'Elena V. Rostova zoning petition logged under #TX-9926',
    referenceId: 'CIV-REP-926'
  },
  {
    id: 'CIV-LOG-003',
    timestamp: '10:04',
    operator: 'Operator 71-B',
    action: 'STATUS UPDATE',
    details: 'Pothole complaint #RM-441 marked for Under Review',
    referenceId: 'CIV-REP-441'
  },
  {
    id: 'CIV-LOG-004',
    timestamp: '10:30',
    operator: 'Operator 71-B',
    action: 'ASSIGNED WORKER',
    details: 'Zoning permit #TX-9926 assigned to Field Inspector Arjun Sharma',
    referenceId: 'CIV-REP-926'
  },
  {
    id: 'CIV-LOG-005',
    timestamp: '11:12',
    operator: 'System Server',
    action: 'RECORD RESOLVED',
    details: 'Illegal dumping cleanup verified and recorded under #WD-102',
    referenceId: 'CIV-REP-102'
  }
];

export const INITIAL_NOTES: StickyNote[] = [
  {
    id: 'note-1',
    text: 'Note to self: Call District 4 lead about the backlog. Archive before Friday!',
    color: '#FFFACD',
    rotation: 'rotate-3'
  },
  {
    id: 'note-2',
    text: 'Urgent Reminder: Call maintenance regarding the jammed typewriter in Booth 3. Ink ribbons arriving Tuesday.',
    color: '#FFFDF5',
    rotation: '-rotate-2'
  }
];
