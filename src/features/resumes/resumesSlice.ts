import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiCall } from '../../api/axios';

export interface Resume {
  id: string;
  fileName: string;
  uploadDate: string;
  jobId: string;
  matchScore?: number;
  skills: string[];
  experience: number;
}

interface ResumesState {
  resumes: Resume[];
  matchedResumes: Resume[];
  loading: boolean;
  uploadLoading: boolean;
  error: string | null;
}

const initialState: ResumesState = {
  resumes: [],
  matchedResumes: [],
  loading: false,
  uploadLoading: false,
  error: null,
};

// Async thunks
export const uploadResumes = createAsyncThunk(
  'resumes/uploadResumes',
  async ({ files, jobId }: { files: FileList; jobId: string }) => {
    const formData = new FormData();
    Array.from(files).forEach((file) => {
      formData.append('resumes', file);
    });
    formData.append('jobId', jobId);
    
    const response = await apiCall.post('/resumes/upload', formData);
    return response.data;
  }
);

export const fetchResumesByJob = createAsyncThunk(
  'resumes/fetchResumesByJob',
  async (jobId: string) => {
    const response = await apiCall.get(`/resumes/job/${jobId}`);
    return response.data;
  }
);

export const fetchMatchedResumes = createAsyncThunk(
  'resumes/fetchMatchedResumes',
  async (jobId: string) => {
    const response = await apiCall.get(`/resumes/matched/${jobId}`);
    return response.data;
  }
);

const resumesSlice = createSlice({
  name: 'resumes',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearResumes: (state) => {
      state.resumes = [];
      state.matchedResumes = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Upload Resumes
      .addCase(uploadResumes.pending, (state) => {
        state.uploadLoading = true;
        state.error = null;
      })
      .addCase(uploadResumes.fulfilled, (state, action) => {
        state.uploadLoading = false;
        state.resumes = [...state.resumes, ...action.payload];
      })
      .addCase(uploadResumes.rejected, (state, action) => {
        state.uploadLoading = false;
        state.error = action.error.message || 'Failed to upload resumes';
      })
      // Fetch Resumes by Job
      .addCase(fetchResumesByJob.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchResumesByJob.fulfilled, (state, action) => {
        state.loading = false;
        state.resumes = action.payload;
      })
      .addCase(fetchResumesByJob.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch resumes';
      })
      // Fetch Matched Resumes
      .addCase(fetchMatchedResumes.fulfilled, (state, action) => {
        state.matchedResumes = action.payload;
      });
  },
});

export const { clearError, clearResumes } = resumesSlice.actions;
export default resumesSlice.reducer;