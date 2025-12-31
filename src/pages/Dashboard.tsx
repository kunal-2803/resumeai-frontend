import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FileText,
  TrendingUp,
  Clock,
  Plus,
  Eye,
  Trash2,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Header from '@/components/Header';
import { getDashboardResumes, DashboardResume } from '@/api/dashboardApi';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';

const statusColors = {
  draft: 'bg-gray-500',
  parsed: 'bg-blue-500',
  generated: 'bg-green-500',
  completed: 'bg-purple-500',
};

const statusLabels = {
  draft: 'Draft',
  parsed: 'Parsed',
  generated: 'Generated',
  completed: 'Completed',
};

const Dashboard = () => {
  const [resumes, setResumes] = useState<DashboardResume[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }

    fetchResumes();
  }, [isAuthenticated, navigate]);

  const fetchResumes = async () => {
    try {
      setIsLoading(true);
      const response = await getDashboardResumes();
      setResumes(response.resumes);
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to load resumes',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getATSScoreColor = (score: number | null) => {
    if (score === null) return 'text-muted-foreground';
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">My Resumes</h1>
            <p className="text-muted-foreground">
              Manage and track all your resume versions
            </p>
          </div>
          <Button onClick={() => navigate('/upload')} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Create New Resume
          </Button>
        </div>

        {resumes.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-16"
          >
            <AlertCircle className="w-16 h-16 text-muted-foreground mb-4" />
            <h2 className="text-2xl font-semibold mb-2">No resumes yet</h2>
            <p className="text-muted-foreground mb-6">
              Get started by creating your first optimized resume
            </p>
            <Button onClick={() => navigate('/upload')} className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Create Your First Resume
            </Button>
          </motion.div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {resumes.map((resume, index) => (
              <motion.div
                key={resume.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-primary" />
                        <CardTitle className="text-lg line-clamp-2">
                          {resume.jobDescription.slice(0, 50)}
                          {resume.jobDescription.length > 50 ? '...' : ''}
                        </CardTitle>
                      </div>
                      <Badge
                        className={`${statusColors[resume.status]} text-white`}
                        variant="default"
                      >
                        {statusLabels[resume.status]}
                      </Badge>
                    </div>
                    <CardDescription className="line-clamp-2">
                      {resume.preview.summary || 'No summary available'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {/* ATS Score */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">ATS Score</span>
                        </div>
                        <span
                          className={`text-lg font-bold ${getATSScoreColor(resume.atsScore)}`}
                        >
                          {resume.atsScore !== null ? `${resume.atsScore}%` : 'N/A'}
                        </span>
                      </div>

                      {/* Skills Preview */}
                      {resume.preview.skills.length > 0 && (
                        <div>
                          <p className="text-xs text-muted-foreground mb-2">Skills</p>
                          <div className="flex flex-wrap gap-1">
                            {resume.preview.skills.slice(0, 3).map((skill, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {skill}
                              </Badge>
                            ))}
                            {resume.preview.skills.length > 3 && (
                              <Badge variant="secondary" className="text-xs">
                                +{resume.preview.skills.length - 3}
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Updated At */}
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        <span>Updated {formatDate(resume.updatedAt)}</span>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 pt-2 border-t">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => navigate(`/edit?id=${resume.id}`)}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={() => {
                            // TODO: Implement delete functionality
                            toast({
                              title: 'Delete',
                              description: 'Delete functionality coming soon',
                            });
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* Stats Summary */}
        {resumes.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-8"
          >
            <Card>
              <CardHeader>
                <CardTitle>Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-2xl font-bold">{resumes.length}</p>
                    <p className="text-sm text-muted-foreground">Total Resumes</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">
                      {resumes.filter((r) => r.atsScore !== null && r.atsScore >= 80).length}
                    </p>
                    <p className="text-sm text-muted-foreground">High ATS Score (≥80%)</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">
                      {resumes.filter((r) => r.status === 'completed').length}
                    </p>
                    <p className="text-sm text-muted-foreground">Completed</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">
                      {resumes.length > 0
                        ? Math.round(
                            resumes
                              .filter((r) => r.atsScore !== null)
                              .reduce((acc, r) => acc + (r.atsScore || 0), 0) /
                              resumes.filter((r) => r.atsScore !== null).length
                          )
                        : 0}
                      %
                    </p>
                    <p className="text-sm text-muted-foreground">Avg ATS Score</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

