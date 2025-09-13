import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { JobCard } from '@/components/dashboard/JobCard';
import { AddJobModal } from '@/components/dashboard/AddJobModal';
import { UploadResumeModal } from '@/components/dashboard/UploadResumeModal';
import { ViewJobModal } from '@/components/dashboard/ViewJobModal';
import { AppDispatch, RootState } from '@/store';
import { fetchJobs, Job } from '@/features/jobs/jobsSlice';
import { useToast } from '@/hooks/use-toast';
import { Plus, Briefcase, FileText, Users, TrendingUp } from 'lucide-react';

export const Dashboard = () => {
  const [showAddJobModal, setShowAddJobModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  
  const dispatch = useDispatch<AppDispatch>();
  const { toast } = useToast();
  const { jobs, loading } = useSelector((state: RootState) => state.jobs);
  const { user } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    dispatch(fetchJobs());
  }, [dispatch]);

  const handleViewJob = (job: Job) => {
    setSelectedJob(job);
    setShowViewModal(true);
  };

  const handleUploadResumes = (job: Job) => {
    setSelectedJob(job);
    setShowUploadModal(true);
  };

  const handleViewMatched = (job: Job) => {
    if (job.resumesUploaded === 0) {
      toast({
        title: 'No Resumes Available',
        description: 'Upload resumes first to view matches',
        variant: 'destructive',
      });
      return;
    }
    
    if (job.matchedResumes === 0) {
      toast({
        title: 'No Matches Found',
        description: 'No qualified candidates found for this position',
      });
      return;
    }

    toast({
      title: 'Matched Resumes',
      description: `Found ${job.matchedResumes} qualified candidates for ${job.title}`,
    });
    
    // Here you would typically navigate to a matches page or open a matches modal
    console.log('View matched resumes for job:', job);
  };

  const stats = {
    totalJobs: jobs.length,
    totalResumes: jobs.reduce((sum, job) => sum + job.resumesUploaded, 0),
    totalMatches: jobs.reduce((sum, job) => sum + job.matchedResumes, 0),
    activeJobs: jobs.filter(job => job.resumesUploaded > 0).length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-dashboard-title">Welcome back, {user?.name}</h1>
          <p className="text-dashboard-body text-muted-foreground mt-1">
            Here's an overview of your recruitment pipeline
          </p>
        </div>
        <Button onClick={() => setShowAddJobModal(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          Add Job Post
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Jobs</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalJobs}</div>
            <p className="text-xs text-muted-foreground">
              {stats.activeJobs} with resumes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Resumes</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalResumes}</div>
            <p className="text-xs text-muted-foreground">
              Across all job posts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Matches</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalMatches}</div>
            <p className="text-xs text-muted-foreground">
              Qualified candidates
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Match Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.totalResumes > 0 
                ? Math.round((stats.totalMatches / stats.totalResumes) * 100)
                : 0
              }%
            </div>
            <p className="text-xs text-muted-foreground">
              Average across all jobs
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Job Posts */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-dashboard-subtitle">Recent Job Posts</h2>
          {jobs.length > 6 && (
            <Button variant="outline" size="sm">
              View All
            </Button>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="h-3 bg-muted rounded"></div>
                    <div className="h-3 bg-muted rounded w-5/6"></div>
                    <div className="flex gap-2">
                      <div className="h-6 bg-muted rounded w-16"></div>
                      <div className="h-6 bg-muted rounded w-16"></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : jobs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobs.slice(0, 6).map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onView={handleViewJob}
                onUploadResumes={handleUploadResumes}
                onViewMatched={handleViewMatched}
              />
            ))}
          </div>
        ) : (
          <Card className="text-center py-12">
            <CardContent>
              <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-dashboard-subtitle mb-2">No job posts yet</h3>
              <p className="text-dashboard-body text-muted-foreground mb-4">
                Create your first job post to start collecting and managing resumes
              </p>
              <Button onClick={() => setShowAddJobModal(true)} className="gap-2">
                <Plus className="w-4 h-4" />
                Create Job Post
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Add Job Modal */}
      <AddJobModal
        open={showAddJobModal}
        onOpenChange={setShowAddJobModal}
      />

      {/* Upload Resume Modal */}
      <UploadResumeModal
        open={showUploadModal}
        onOpenChange={setShowUploadModal}
        job={selectedJob}
      />

      {/* View Job Modal */}
      <ViewJobModal
        open={showViewModal}
        onOpenChange={setShowViewModal}
        job={selectedJob}
      />
    </div>
  );
};