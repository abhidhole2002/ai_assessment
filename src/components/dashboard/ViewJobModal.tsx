import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Job } from '@/features/jobs/jobsSlice';
import { 
  MapPin, 
  Calendar, 
  Briefcase, 
  Users, 
  FileText,
  X 
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface ViewJobModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  job: Job | null;
}

export const ViewJobModal = ({ open, onOpenChange, job }: ViewJobModalProps) => {
  if (!job) return null;

  const datePosted = formatDistanceToNow(new Date(job.datePosted), { addSuffix: true });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <DialogTitle className="text-dashboard-title pr-8">
                {job.title}
              </DialogTitle>
              <DialogDescription className="mt-2 flex items-center gap-4 text-dashboard-caption">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  Posted {datePosted}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {job.location}
                </span>
                <span className="flex items-center gap-1">
                  <Briefcase className="w-4 h-4" />
                  {job.experience}+ years
                </span>
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="flex-1 pr-4">
          <div className="space-y-6">
            {/* Job Description */}
            <div>
              <h3 className="text-dashboard-subtitle mb-3">Job Description</h3>
              <div className="prose prose-sm max-w-none">
                <p className="text-dashboard-body text-muted-foreground whitespace-pre-line">
                  {job.description}
                </p>
              </div>
            </div>

            {/* Required Skills */}
            {job.skills.length > 0 && (
              <div>
                <h3 className="text-dashboard-subtitle mb-3">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((skill) => (
                    <Badge key={skill} variant="secondary">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Job Statistics */}
            <div>
              <h3 className="text-dashboard-subtitle mb-3">Application Statistics</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 border rounded-lg">
                  <FileText className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">{job.resumesUploaded}</p>
                    <p className="text-xs text-muted-foreground">Total Resumes</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 border rounded-lg">
                  <Users className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">{job.matchedResumes}</p>
                    <p className="text-xs text-muted-foreground">Qualified Matches</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Requirements Summary */}
            <div>
              <h3 className="text-dashboard-subtitle mb-3">Requirements Summary</h3>
              <div className="space-y-2 text-dashboard-body text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4" />
                  <span>Minimum {job.experience} years of experience required</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span>Location: {job.location}</span>
                </div>
                {job.skills.length > 0 && (
                  <div className="flex items-start gap-2">
                    <FileText className="w-4 h-4 mt-0.5" />
                    <span>Key skills: {job.skills.slice(0, 3).join(', ')}
                      {job.skills.length > 3 && ` and ${job.skills.length - 3} more`}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Match Rate */}
            {job.resumesUploaded > 0 && (
              <div>
                <h3 className="text-dashboard-subtitle mb-3">Performance Metrics</h3>
                <div className="p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Match Rate</span>
                    <span className="text-sm font-bold">
                      {Math.round((job.matchedResumes / job.resumesUploaded) * 100)}%
                    </span>
                  </div>
                  <div className="w-full bg-background rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full"
                      style={{ 
                        width: `${(job.matchedResumes / job.resumesUploaded) * 100}%` 
                      }}
                    ></div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {job.matchedResumes} out of {job.resumesUploaded} candidates qualified
                  </p>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Footer Actions */}
        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};