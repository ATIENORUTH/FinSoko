// Mock API service to simulate AI outputs and backend responses

const mockUsers = [
  { id: 1, fullName: 'John Citizen', email: 'citizen@example.com', constituency: 'Central', ward: 'Ward 1', password: 'password123', role: 'citizen' },
  { id: 2, fullName: 'Jane Collector', email: 'collector@example.com', constituency: 'Central', ward: 'Ward 2', password: 'password123', role: 'collector' },
  { id: 3, fullName: 'Admin Gov', email: 'gov@example.com', constituency: 'Central', ward: 'Ward 3', password: 'password123', role: 'government' }
];

const mockPickupRequests = [
  { id: 1, userId: 1, location: '123 Main St', ward: 'Ward 1', status: 'pending', date: '2024-01-15', wasteType: 'general' },
  { id: 2, userId: 1, location: '456 Oak Ave', ward: 'Ward 1', status: 'completed', date: '2024-01-14', wasteType: 'recyclable' },
  { id: 3, userId: 1, location: '789 Pine Rd', ward: 'Ward 2', status: 'pending', date: '2024-01-16', wasteType: 'hazardous' }
];

const mockDumpingReports = [
  { id: 1, userId: 1, location: 'Industrial Zone A', status: 'investigating', date: '2024-01-10', severity: 'high' },
  { id: 2, userId: 1, location: 'River Bank', status: 'resolved', date: '2024-01-05', severity: 'medium' }
];

const mockCollectionSchedules = [
  { id: 1, ward: 'Ward 1', day: 'Monday', time: '08:00 AM', wasteType: 'general' },
  { id: 2, ward: 'Ward 1', day: 'Wednesday', time: '08:00 AM', wasteType: 'recyclable' },
  { id: 3, ward: 'Ward 2', day: 'Tuesday', time: '09:00 AM', wasteType: 'general' },
  { id: 4, ward: 'Ward 2', day: 'Thursday', time: '09:00 AM', wasteType: 'recyclable' }
];

const mockRewards = [
  { id: 1, userId: 1, points: 150, date: '2024-01-15', activity: 'recycling' },
  { id: 2, userId: 1, points: 50, date: '2024-01-14', activity: 'report_dumping' }
];

const mockOptimizedRoutes = [
  { id: 1, collectorId: 2, stops: ['123 Main St', '456 Oak Ave', '789 Pine Rd'], estimatedTime: '2h 30m', distance: '15km' },
  { id: 2, collectorId: 2, stops: ['321 Elm St', '654 Maple Dr'], estimatedTime: '1h 15m', distance: '8km' }
];

const mockRecyclers = [
  { id: 1, name: 'GreenRecycle Co', location: 'Central District', materials: ['plastic', 'paper', 'glass'], rating: 4.5 },
  { id: 2, name: 'EcoWaste Solutions', location: 'North District', materials: ['metal', 'electronics'], rating: 4.8 },
  { id: 3, name: 'CleanFuture Ltd', location: 'South District', materials: ['plastic', 'glass', 'organic'], rating: 4.2 }
];

const mockAnalytics = {
  wasteHotspots: [
    { location: 'Industrial Zone A', count: 45, severity: 'high' },
    { location: 'River Bank', count: 32, severity: 'medium' },
    { location: 'Market Square', count: 28, severity: 'medium' },
    { location: 'Residential Area B', count: 15, severity: 'low' }
  ],
  collectionPerformance: [
    { month: 'Jan', collected: 450, target: 500 },
    { month: 'Feb', collected: 480, target: 500 },
    { month: 'Mar', collected: 520, target: 500 },
    { month: 'Apr', collected: 490, target: 500 },
    { month: 'May', collected: 510, target: 500 }
  ],
  recyclingRate: [
    { month: 'Jan', rate: 35 },
    { month: 'Feb', rate: 38 },
    { month: 'Mar', rate: 42 },
    { month: 'Apr', rate: 40 },
    { month: 'May', rate: 45 }
  ],
  floodRiskZones: [
    { zone: 'Zone A', risk: 'high', wasteLevel: 85 },
    { zone: 'Zone B', risk: 'medium', wasteLevel: 60 },
    { zone: 'Zone C', risk: 'low', wasteLevel: 30 },
    { zone: 'Zone D', risk: 'high', wasteLevel: 78 }
  ]
};

// Simulate AI waste classification
export const classifyWaste = async (imageData) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const types = ['plastic', 'paper', 'glass', 'metal', 'organic', 'hazardous'];
      const randomType = types[Math.floor(Math.random() * types.length)];
      resolve({
        classification: randomType,
        confidence: (Math.random() * 0.3 + 0.7).toFixed(2),
        recyclable: ['plastic', 'paper', 'glass', 'metal'].includes(randomType)
      });
    }, 1000);
  });
};

// Simulate AI route optimization
export const optimizeRoutes = async (collectorId) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockOptimizedRoutes.filter(r => r.collectorId === collectorId));
    }, 800);
  });
};

// Authentication
export const login = async (email, password) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = mockUsers.find(u => u.email === email && u.password === password);
      if (user) {
        const { password, ...userWithoutPassword } = user;
        resolve(userWithoutPassword);
      } else {
        reject(new Error('Invalid credentials'));
      }
    }, 500);
  });
};

export const signup = async (userData) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newUser = {
        id: mockUsers.length + 1,
        ...userData,
        role: 'citizen'
      };
      mockUsers.push(newUser);
      const { password, ...userWithoutPassword } = newUser;
      resolve(userWithoutPassword);
    }, 500);
  });
};

// Citizen APIs
export const getPickupRequests = async (userId) => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockPickupRequests.filter(r => r.userId === userId)), 300);
  });
};

export const createPickupRequest = async (requestData) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newRequest = { id: mockPickupRequests.length + 1, ...requestData, status: 'pending' };
      mockPickupRequests.push(newRequest);
      resolve(newRequest);
    }, 300);
  });
};

export const getDumpingReports = async (userId) => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockDumpingReports.filter(r => r.userId === userId)), 300);
  });
};

export const createDumpingReport = async (reportData) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newReport = { id: mockDumpingReports.length + 1, ...reportData, status: 'investigating' };
      mockDumpingReports.push(newReport);
      resolve(newReport);
    }, 300);
  });
};

export const getCollectionSchedules = async (ward) => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockCollectionSchedules.filter(s => s.ward === ward)), 300);
  });
};

export const getRewards = async (userId) => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockRewards.filter(r => r.userId === userId)), 300);
  });
};

// Collector APIs
export const getCollectorRoutes = async (collectorId) => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockOptimizedRoutes.filter(r => r.collectorId === collectorId)), 300);
  });
};

export const getAllPickupRequests = async () => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockPickupRequests), 300);
  });
};

export const updatePickupStatus = async (requestId, status) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const request = mockPickupRequests.find(r => r.id === requestId);
      if (request) {
        request.status = status;
        resolve(request);
      }
    }, 300);
  });
};

// Marketplace APIs
export const getRecyclers = async () => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockRecyclers), 300);
  });
};

export const notifyNearestRecycler = async (location, wasteType) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const nearest = mockRecyclers[0];
      resolve({ success: true, recycler: nearest, message: `Notification sent to ${nearest.name}` });
    }, 500);
  });
};

// Government APIs
export const getAnalytics = async () => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockAnalytics), 500);
  });
};
