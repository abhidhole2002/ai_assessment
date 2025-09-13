import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiCall } from '../../api/axios';

export interface Job {
  id: string;
  title: string;
  description: string;
  experience: number;
  skills: string[];
  location: string;
  datePosted: string;
  resumesUploaded: number;
  matchedResumes: number;
}

interface JobsState {
  jobs: Job[];
  loading: boolean;
  error: string | null;
  createLoading: boolean;
}

const initialState: JobsState = {
  jobs: [],
  loading: false,
  error: null,
  createLoading: false,
};

// Async thunks
export const fetchJobs = createAsyncThunk(
  'jobs/fetchJobs',
  async () => {
    const response = await apiCall.get('/jobs');
    return response.data;
  }
);

export const createJob = createAsyncThunk(
  'jobs/createJob',
  async (jobData: Omit<Job, 'id' | 'datePosted' | 'resumesUploaded' | 'matchedResumes'>) => {
    const response = await apiCall.post('/jobs', jobData);
    return response.data;
  }
);

export const deleteJob = createAsyncThunk(
  'jobs/deleteJob',
  async (jobId: string) => {
    await apiCall.delete(`/jobs/${jobId}`);
    return jobId;
  }
);

const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Jobs
      .addCase(fetchJobs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchJobs.fulfilled, (state, action) => {
        state.loading = false;
        state.jobs = action.payload;
      })
      .addCase(fetchJobs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch jobs';
      })
      // Create Job
      .addCase(createJob.pending, (state) => {
        state.createLoading = true;
        state.error = null;
      })
      .addCase(createJob.fulfilled, (state, action) => {
        state.createLoading = false;
        state.jobs.unshift(action.payload);
      })
      .addCase(createJob.rejected, (state, action) => {
        state.createLoading = false;
        state.error = action.error.message || 'Failed to create job';
      })
      // Delete Job
      .addCase(deleteJob.fulfilled, (state, action) => {
        state.jobs = state.jobs.filter(job => job.id !== action.payload);
      });
  },
});

export const { clearError } = jobsSlice.actions;
export default jobsSlice.reducer;