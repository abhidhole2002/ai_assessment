import { Job } from '@/features/jobs/jobsSlice';
import { Resume } from '@/features/resumes/resumesSlice';

// Mock delay to simulate network requests
export const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Mock user data
export const mockUser = {
  id: '1',
  email: 'demo@recruitpro.com',
  name: 'Demo User',
};

// Mock job data
export const mockJobs: Job[] = [
  {
    id: '1',
    title: 'Senior React Developer',
    description: 'We are looking for an experienced React developer to join our frontend team. You will be responsible for building scalable web applications, collaborating with design teams, and mentoring junior developers.',
    experience: 5,
    skills: ['React', 'TypeScript', 'Node.js', 'GraphQL', 'AWS'],
    location: 'San Francisco, CA',
    datePosted: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
    resumesUploaded: 23,
    matchedResumes: 8,
  },
  {
    id: '2',
    title: 'Full Stack Engineer',
    description: 'Join our engineering team to build cutting-edge web applications. You will work across the entire stack, from frontend user interfaces to backend APIs and database design.',
    experience: 3,
    skills: ['JavaScript', 'Python', 'React', 'Django', 'PostgreSQL'],
    location: 'Remote',
    datePosted: new Date(Date.now() - 86400000 * 5).toISOString(), // 5 days ago
    resumesUploaded: 45,
    matchedResumes: 12,
  },
  {
    id: '3',
    title: 'DevOps Engineer',
    description: 'We need a DevOps engineer to help streamline our deployment processes and maintain our cloud infrastructure. Experience with containerization and CI/CD pipelines is essential.',
    experience: 4,
    skills: ['Docker', 'Kubernetes', 'AWS', 'Jenkins', 'Terraform'],
    location: 'New York, NY',
    datePosted: new Date(Date.now() - 86400000 * 7).toISOString(), // 7 days ago
    resumesUploaded: 0,
    matchedResumes: 0,
  },
  {
    id: '4',
    title: 'Product Manager',
    description: 'Lead product strategy and work closely with engineering, design, and marketing teams to deliver exceptional user experiences. Strong analytical skills and technical background preferred.',
    experience: 6,
    skills: ['Product Strategy', 'Agile', 'Analytics', 'User Research', 'SQL'],
    location: 'Los Angeles, CA',
    datePosted: new Date(Date.now() - 86400000 * 10).toISOString(), // 10 days ago
    resumesUploaded: 18,
    matchedResumes: 5,
  },
  {
    id: '5',
    title: 'UI/UX Designer',
    description: 'Create beautiful and intuitive user interfaces for our web and mobile applications. Collaborate with product and engineering teams to deliver exceptional user experiences.',
    experience: 3,
    skills: ['Figma', 'Sketch', 'Adobe Creative Suite', 'Prototyping', 'User Research'],
    location: 'Hybrid',
    datePosted: new Date(Date.now() - 86400000 * 14).toISOString(), // 14 days ago
    resumesUploaded: 31,
    matchedResumes: 7,
  },
  {
    id: '6',
    title: 'Data Scientist',
    description: 'Apply machine learning and statistical analysis to solve complex business problems. Work with large datasets to extract insights and build predictive models.',
    experience: 4,
    skills: ['Python', 'R', 'Machine Learning', 'SQL', 'TensorFlow'],
    location: 'Chicago, IL',
    datePosted: new Date(Date.now() - 86400000 * 21).toISOString(), // 21 days ago
    resumesUploaded: 0,
    matchedResumes: 0,
  },
];

// Mock resume data
export const mockResumes: Resume[] = [
  {
    id: '1',
    fileName: 'john_doe_resume.pdf',
    uploadDate: new Date().toISOString(),
    jobId: '1',
    matchScore: 85,
    skills: ['React', 'TypeScript', 'Node.js'],
    experience: 6,
  },
  {
    id: '2',
    fileName: 'jane_smith_resume.pdf',
    uploadDate: new Date().toISOString(),
    jobId: '1',
    matchScore: 92,
    skills: ['React', 'TypeScript', 'GraphQL', 'AWS'],
    experience: 7,
  },
  {
    id: '3',
    fileName: 'mike_johnson_resume.pdf',
    uploadDate: new Date().toISOString(),
    jobId: '2',
    matchScore: 78,
    skills: ['JavaScript', 'Python', 'React'],
    experience: 4,
  },
];

// Mock API functions
export const mockAPI = {
  // Auth endpoints
  async signIn(email: string, password: string) {
    await delay(1000);
    if (email === 'demo@recruitpro.com' && password === 'demo123') {
      return {
        user: mockUser,
        token: 'mock-jwt-token-' + Date.now(),
      };
    }
    throw new Error('Invalid credentials');
  },

  async signUp(name: string, email: string, password: string) {
    await delay(1000);
    return {
      user: { ...mockUser, name, email },
      token: 'mock-jwt-token-' + Date.now(),
    };
  },

  async verifyToken() {
    await delay(500);
    return { user: mockUser };
  },

  // Job endpoints
  async fetchJobs() {
    await delay(800);
    return mockJobs;
  },

  async createJob(jobData: Omit<Job, 'id' | 'datePosted' | 'resumesUploaded' | 'matchedResumes'>) {
    await delay(1000);
    const newJob: Job = {
      ...jobData,
      id: Date.now().toString(),
      datePosted: new Date().toISOString(),
      resumesUploaded: 0,
      matchedResumes: 0,
    };
    mockJobs.unshift(newJob);
    return newJob;
  },

  async deleteJob(jobId: string) {
    await delay(500);
    const index = mockJobs.findIndex(job => job.id === jobId);
    if (index > -1) {
      mockJobs.splice(index, 1);
    }
  },

  // Resume endpoints
  async uploadResumes(files: FileList, jobId: string) {
    await delay(2000); // Simulate upload time
    const uploadedResumes: Resume[] = [];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const resume: Resume = {
        id: Date.now().toString() + i,
        fileName: file.name,
        uploadDate: new Date().toISOString(),
        jobId,
        matchScore: Math.floor(Math.random() * 40) + 60, // Random score between 60-100
        skills: ['React', 'JavaScript', 'TypeScript', 'Python', 'SQL'].slice(0, Math.floor(Math.random() * 3) + 2),
        experience: Math.floor(Math.random() * 8) + 1,
      };
      uploadedResumes.push(resume);
      mockResumes.push(resume); // Add to global mock data
    }

    // Update job with new resume count
    const jobIndex = mockJobs.findIndex(j => j.id === jobId);
    if (jobIndex !== -1) {
      mockJobs[jobIndex].resumesUploaded += uploadedResumes.length;
      // Calculate matches (resumes with score > 75)
      const newMatches = uploadedResumes.filter(r => (r.matchScore || 0) > 75).length;
      mockJobs[jobIndex].matchedResumes += newMatches;
    }

    return uploadedResumes;
  },

  async fetchResumesByJob(jobId: string) {
    await delay(500);
    return mockResumes.filter(resume => resume.jobId === jobId);
  },

  async fetchMatchedResumes(jobId: string) {
    await delay(500);
    return mockResumes.filter(resume => resume.jobId === jobId && (resume.matchScore || 0) > 75);
  },
};