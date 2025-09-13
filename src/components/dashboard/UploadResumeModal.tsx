import { useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { uploadResumes } from '@/features/resumes/resumesSlice';
import { AppDispatch, RootState } from '@/store';
import { 
  Upload, 
  FileText, 
  X, 
  CheckCircle, 
  AlertCircle, 
  Loader2,
  Plus 
} from 'lucide-react';
import { Job } from '@/features/jobs/jobsSlice';

interface UploadResumeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  job: Job | null;
}

interface FileStatus {
  file: File;
  status: 'pending' | 'uploading' | 'success' | 'error';
  progress: number;
  error?: string;
}

export const UploadResumeModal = ({ open, onOpenChange, job }: UploadResumeModalProps) => {
  const [files, setFiles] = useState<FileStatus[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dispatch = useDispatch<AppDispatch>();
  const { toast } = useToast();
  const { uploadLoading } = useSelector((state: RootState) => state.resumes);

  const acceptedFileTypes = '.pdf,.doc,.docx';
  const maxFileSize = 10 * 1024 * 1024; // 10MB

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    const validFiles: FileStatus[] = [];

    selectedFiles.forEach((file) => {
      // Check file type
      const fileExtension = file.name.toLowerCase().split('.').pop();
      if (!['pdf', 'doc', 'docx'].includes(fileExtension || '')) {
        toast({
          title: 'Invalid File Type',
          description: `${file.name}: Only PDF, DOC, and DOCX files are allowed`,
          variant: 'destructive',
        });
        return;
      }

      // Check file size
      if (file.size > maxFileSize) {
        toast({
          title: 'File Too Large',
          description: `${file.name}: File size must be less than 10MB`,
          variant: 'destructive',
        });
        return;
      }

      // Check for duplicates
      if (files.some(f => f.file.name === file.name && f.file.size === file.size)) {
        toast({
          title: 'Duplicate File',
          description: `${file.name}: This file is already selected`,
          variant: 'destructive',
        });
        return;
      }

      validFiles.push({
        file,
        status: 'pending',
        progress: 0,
      });
    });

    setFiles(prev => [...prev, ...validFiles]);
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (!job || files.length === 0) return;

    const pendingFiles = files.filter(f => f.status === 'pending');
    if (pendingFiles.length === 0) {
      toast({
        title: 'No Files to Upload',
        description: 'Please select files to upload',
        variant: 'destructive',
      });
      return;
    }

    try {
      // Update status to uploading
      setFiles(prev => prev.map(f => 
        f.status === 'pending' 
          ? { ...f, status: 'uploading' as const, progress: 0 }
          : f
      ));

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setFiles(prev => prev.map(f => 
          f.status === 'uploading' 
            ? { ...f, progress: Math.min(f.progress + 10, 90) }
            : f
        ));
      }, 200);

      // Create FileList for upload
      const fileList = new DataTransfer();
      pendingFiles.forEach(({ file }) => fileList.items.add(file));

      await dispatch(uploadResumes({
        files: fileList.files,
        jobId: job.id,
      })).unwrap();

      clearInterval(progressInterval);

      // Update status to success
      setFiles(prev => prev.map(f => 
        f.status === 'uploading' 
          ? { ...f, status: 'success' as const, progress: 100 }
          : f
      ));

      toast({
        title: 'Upload Successful',
        description: `${pendingFiles.length} resume(s) uploaded successfully`,
      });

      // Auto close after success
      setTimeout(() => {
        onOpenChange(false);
        setFiles([]);
      }, 2000);

    } catch (error) {
      // Update status to error
      setFiles(prev => prev.map(f => 
        f.status === 'uploading' 
          ? { ...f, status: 'error' as const, error: error as string }
          : f
      ));

      toast({
        title: 'Upload Failed',
        description: error as string,
        variant: 'destructive',
      });
    }
  };

  const getFileIcon = (fileName: string) => {
    const extension = fileName.toLowerCase().split('.').pop();
    return <FileText className="w-4 h-4" />;
  };

  const getStatusIcon = (status: FileStatus['status']) => {
    switch (status) {
      case 'pending':
        return <FileText className="w-4 h-4 text-muted-foreground" />;
      case 'uploading':
        return <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />;
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
    }
  };

  const getStatusText = (fileStatus: FileStatus) => {
    switch (fileStatus.status) {
      case 'pending':
        return 'Ready to upload';
      case 'uploading':
        return `Uploading ${fileStatus.progress}%`;
      case 'success':
        return 'Upload complete';
      case 'error':
        return fileStatus.error || 'Upload failed';
    }
  };

  const pendingCount = files.filter(f => f.status === 'pending').length;
  const successCount = files.filter(f => f.status === 'success').length;
  const isUploading = files.some(f => f.status === 'uploading');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-dashboard-title">
            Upload Resumes
          </DialogTitle>
          <DialogDescription>
            Upload multiple PDF, DOC, or DOCX files for: <strong>{job?.title}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col space-y-4">
          {/* Upload Area */}
          <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={acceptedFileTypes}
              onChange={handleFileSelect}
              className="hidden"
              disabled={isUploading}
            />
            <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground mb-2">
              Click to select files or drag and drop
            </p>
            <p className="text-xs text-muted-foreground mb-4">
              Supports PDF, DOC, DOCX (max 10MB each)
            </p>
            <Button 
              onClick={() => fileInputRef.current?.click()}
              variant="outline"
              disabled={isUploading}
              className="gap-2"
            >
              <Plus className="w-4 h-4" />
              Select Files
            </Button>
          </div>

          {/* File List */}
          {files.length > 0 && (
            <div className="flex-1 overflow-auto">
              <div className="space-y-2">
                <h4 className="text-sm font-medium">
                  Selected Files ({files.length})
                </h4>
                <div className="space-y-2 max-h-60 overflow-auto">
                  {files.map((fileStatus, index) => (
                    <div
                      key={`${fileStatus.file.name}-${index}`}
                      className="flex items-center gap-3 p-3 border rounded-lg"
                    >
                      {getStatusIcon(fileStatus.status)}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {fileStatus.file.name}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <p className="text-xs text-muted-foreground">
                            {(fileStatus.file.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                          <Badge 
                            variant={
                              fileStatus.status === 'success' ? 'default' :
                              fileStatus.status === 'error' ? 'destructive' :
                              fileStatus.status === 'uploading' ? 'secondary' : 'outline'
                            }
                            className="text-xs"
                          >
                            {getStatusText(fileStatus)}
                          </Badge>
                        </div>
                        {fileStatus.status === 'uploading' && (
                          <Progress 
                            value={fileStatus.progress} 
                            className="mt-2 h-1"
                          />
                        )}
                      </div>
                      {fileStatus.status === 'pending' && (
                        <Button
                          onClick={() => removeFile(index)}
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          disabled={isUploading}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t">
          <div className="text-sm text-muted-foreground">
            {successCount > 0 && (
              <span className="text-green-600">
                {successCount} uploaded successfully
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                onOpenChange(false);
                setFiles([]);
              }}
              disabled={isUploading}
            >
              {successCount > 0 ? 'Close' : 'Cancel'}
            </Button>
            {pendingCount > 0 && (
              <Button
                onClick={handleUpload}
                disabled={isUploading || pendingCount === 0}
                className="gap-2"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Upload {pendingCount} file{pendingCount !== 1 ? 's' : ''}
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};