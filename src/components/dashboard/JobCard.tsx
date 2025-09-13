import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { 
  Eye, 
  Share2, 
  Upload, 
  Users, 
  Calendar,
  MapPin,
  Briefcase,
  ChevronDown,
  ExternalLink
} from 'lucide-react';
import { Job } from '@/features/jobs/jobsSlice';
import { formatDistanceToNow } from 'date-fns';

interface JobCardProps {
  job: Job;
  onView: (job: Job) => void;
  onUploadResumes: (job: Job) => void;
  onViewMatched: (job: Job) => void;
}

export const JobCard = ({ job, onView, onUploadResumes, onViewMatched }: JobCardProps) => {
  const [isSharing, setIsSharing] = useState(false);
  const { toast } = useToast();

  const handleShare = (platform: 'instagram' | 'linkedin') => {
    setIsSharing(true);
    
    // Simulate sharing API call
    setTimeout(() => {
      setIsSharing(false);
      toast({
        title: 'Posted Successfully',
        description: `Job posted to ${platform.charAt(0).toUpperCase() + platform.slice(1)}`,
      });
    }, 1500);
  };

  const datePosted = formatDistanceToNow(new Date(job.datePosted), { addSuffix: true });

  return (
    <Card className="hover:shadow-lg transition-all duration-200 animate-fade-in border border-border">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg font-semibold line-clamp-2 mb-2">
              {job.title}
            </CardTitle>
            <CardDescription className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1 whitespace-nowrap">
                <Calendar className="w-3 h-3" />
                {datePosted}
              </span>
              <span className="flex items-center gap-1 whitespace-nowrap">
                <MapPin className="w-3 h-3" />
                {job.location}
              </span>
              <span className="flex items-center gap-1 whitespace-nowrap">
                <Briefcase className="w-3 h-3" />
                {job.experience}+ years
              </span>
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Job Description Preview */}
        <div>
          <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
            {job.description}
          </p>
        </div>

        {/* Skills Tags */}
        <div className="flex flex-wrap gap-1.5">
          {job.skills.slice(0, 4).map((skill) => (
            <Badge key={skill} variant="secondary" className="text-xs px-2 py-0.5">
              {skill}
            </Badge>
          ))}
          {job.skills.length > 4 && (
            <Badge variant="outline" className="text-xs px-2 py-0.5">
              +{job.skills.length - 4}
            </Badge>
          )}
        </div>

        {/* Statistics */}
        {job.resumesUploaded > 0 && (
          <div className="flex items-center justify-between text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                <span className="font-medium">{job.resumesUploaded}</span>
                <span>resumes</span>
              </span>
              {job.matchedResumes > 0 && (
                <span className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  <span className="font-medium text-green-600">{job.matchedResumes}</span>
                  <span>matches</span>
                </span>
              )}
            </div>
            {job.resumesUploaded > 0 && (
              <div className="text-right">
                <span className="font-semibold text-foreground">
                  {Math.round((job.matchedResumes / job.resumesUploaded) * 100)}%
                </span>
                <span className="ml-1">match rate</span>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2">
          {/* Top Row */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => onView(job)}
            className="h-9 text-xs font-medium"
          >
            <Eye className="w-3.5 h-3.5 mr-1.5" />
            View Details
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="outline" 
                size="sm" 
                disabled={isSharing}
                className="h-9 text-xs font-medium"
              >
                <Share2 className="w-3.5 h-3.5 mr-1.5" />
                {isSharing ? 'Posting...' : 'Post Job'}
                <ChevronDown className="w-3 h-3 ml-1" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem 
                onClick={() => handleShare('linkedin')}
                className="cursor-pointer"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                LinkedIn
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => handleShare('instagram')}
                className="cursor-pointer"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Instagram
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Bottom Row */}
          <Button
            variant="default"
            size="sm"
            onClick={() => onUploadResumes(job)}
            className="h-9 text-xs font-medium"
          >
            <Upload className="w-3.5 h-3.5 mr-1.5" />
            Upload Resume
          </Button>

          <Button
            variant={job.resumesUploaded > 0 ? "default" : "outline"}
            size="sm"
            onClick={() => onViewMatched(job)}
            disabled={job.resumesUploaded === 0}
            className="h-9 text-xs font-medium"
          >
            <Users className="w-3.5 h-3.5 mr-1.5" />
            {job.resumesUploaded > 0 ? `${job.matchedResumes} Matched` : 'No Matches'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};