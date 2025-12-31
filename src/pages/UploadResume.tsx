import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, Clipboard, ArrowRight, Check, X, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Header from '@/components/Header';
import Loading from '@/components/Loading';
import { uploadResume } from '@/api/resumeApi';
import { FILE_UPLOAD } from '@/utils/constants';
import { useResume } from '@/context/ResumeContext';

const UploadResume = () => {
  const navigate = useNavigate();
  const { updateResumeData, updateResumeId } = useResume();
  const [activeTab, setActiveTab] = useState<'upload' | 'paste'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const validateFile = (f: File): string | null => {
    if (f.size > FILE_UPLOAD.MAX_SIZE_MB * 1024 * 1024) {
      return `File size must be less than ${FILE_UPLOAD.MAX_SIZE_MB}MB`;
    }
    if (!FILE_UPLOAD.ACCEPTED_MIME_TYPES.includes(f.type as typeof FILE_UPLOAD.ACCEPTED_MIME_TYPES[number])) {
      return 'Please upload a PDF or Word document';
    }
    return null;
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      const error = validateFile(droppedFile);
      if (error) {
        setUploadError(error);
        return;
      }
      setFile(droppedFile);
      setUploadError(null);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      const error = validateFile(selectedFile);
      if (error) {
        setUploadError(error);
        return;
      }
      setFile(selectedFile);
      setUploadError(null);
    }
  };

  const handleContinue = async () => {
    setIsUploading(true);
    setUploadError(null);

    try {
      const dataToUpload = activeTab === 'upload' ? file : pastedText;
      if (!dataToUpload) {
        setUploadError('Please upload a file or paste your resume text');
        setIsUploading(false);
        return;
      }

      // Call API
      const result = await uploadResume(dataToUpload);

      if (result.success) {
        // Store parsed resume data in context
        if (result.parsedData) {
          updateResumeData(result.parsedData);
        }
        
        // Store resume ID
        if (result.resumeId) {
          updateResumeId(result.resumeId);
        }

        // Store in session for next page
        sessionStorage.setItem('resumeUploaded', 'true');
        navigate('/job-description');
      } else {
        setUploadError('Failed to upload resume. Please try again.');
      }
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Failed to upload resume. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const canContinue = activeTab === 'upload' ? !!file : pastedText.trim().length > 50;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-foreground mb-2">Upload Your Resume</h1>
          <p className="text-muted-foreground">
            Start by uploading your existing resume or pasting the text directly
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card border border-border rounded-xl shadow-lg overflow-hidden"
        >
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'upload' | 'paste')}>
            <TabsList className="w-full rounded-none border-b border-border bg-muted/50 p-0 h-auto">
              <TabsTrigger
                value="upload"
                className="flex-1 py-4 rounded-none data-[state=active]:bg-card data-[state=active]:shadow-none border-b-2 border-transparent data-[state=active]:border-primary"
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload File
              </TabsTrigger>
              <TabsTrigger
                value="paste"
                className="flex-1 py-4 rounded-none data-[state=active]:bg-card data-[state=active]:shadow-none border-b-2 border-transparent data-[state=active]:border-primary"
              >
                <Clipboard className="w-4 h-4 mr-2" />
                Paste Text
              </TabsTrigger>
            </TabsList>

            <div className="p-6">
              <TabsContent value="upload" className="mt-0">
                <div
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  className={`relative border-2 border-dashed rounded-lg p-12 text-center transition-all ${
                    dragActive
                      ? 'border-primary bg-primary/5'
                      : file
                      ? 'border-success bg-success/5'
                      : 'border-border hover:border-primary/50 hover:bg-muted/50'
                  }`}
                >
                  <input
                    type="file"
                    accept={FILE_UPLOAD.ACCEPTED_TYPES.join(',')}
                    onChange={handleFileSelect}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />

                  {file ? (
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-14 h-14 rounded-full bg-success/10 flex items-center justify-center">
                        <Check className="w-7 h-7 text-success" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{file.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFile(null);
                        }}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <X className="w-4 h-4 mr-1" />
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
                        <FileText className="w-7 h-7 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">
                          Drag and drop your resume here
                        </p>
                        <p className="text-sm text-muted-foreground">
                          or click to browse • PDF, DOC, DOCX up to {FILE_UPLOAD.MAX_SIZE_MB}MB
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="paste" className="mt-0">
                <Textarea
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder="Paste your resume text here...

Include your:
• Contact information
• Professional summary
• Work experience
• Skills
• Education"
                  className="min-h-[300px] resize-none"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  {pastedText.length > 0 && (
                    <>
                      {pastedText.length} characters
                      {pastedText.length < 50 && ' (minimum 50 required)'}
                    </>
                  )}
                </p>
              </TabsContent>

              {uploadError && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive mt-4"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span className="text-sm">{uploadError}</span>
                </motion.div>
              )}

              <div className="mt-6 flex justify-end">
                <Button
                  onClick={handleContinue}
                  disabled={!canContinue || isUploading}
                  className="min-w-[140px]"
                >
                  {isUploading ? (
                    <Loading message="" />
                  ) : (
                    <>
                      Continue
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </Tabs>
        </motion.div>
      </main>
    </div>
  );
};

export default UploadResume;
