import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TutorLayout from './TutorLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { BookOpen, MapPin, Clock, Calendar, Monitor, Home } from 'lucide-react';
import { toast } from 'sonner';
import { getTuitionPosts, TuitionPost } from '../../api/userApi';

export default function TuitionFeed() {
  const navigate = useNavigate();
  const [tuitionPosts, setTuitionPosts] = useState<TuitionPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setIsLoading(true);
        const posts = await getTuitionPosts();
        // Filter to show only student posts (where user role is STUDENT)
        const studentPosts = posts.filter(post => post.user.role === 'STUDENT');
        setTuitionPosts(studentPosts);
      } catch (error: any) {
        console.error('Error fetching tuition posts:', error);
        toast.error(error.message || 'Failed to load tuition posts');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPosts();
  }, []);

  const handleViewDetails = (postId: number) => {
    navigate(`/tutor/post/${postId}`);
  };

  const getModeIcon = (modes: string[]) => {
    if (modes.includes('Online') && modes.includes('Home')) {
      return <span className="text-xs">Online/Home</span>;
    }
    if (modes.includes('Online')) return <Monitor className="size-4" />;
    if (modes.includes('Home')) return <Home className="size-4" />;
    return <span className="text-xs">Flexible</span>;
  };

  const getModeText = (modes: string[]) => {
    if (modes.includes('Online') && modes.includes('Home')) return 'Flexible';
    if (modes.includes('Online')) return 'Online';
    if (modes.includes('Home')) return 'Home Visit';
    return 'Flexible';
  };

  if (isLoading) {
    return (
      <TutorLayout>
        <div className="space-y-6">
          <div>
            <h1>Tuition Opportunities</h1>
            <p className="text-muted-foreground mt-2">
              Browse student requirements and apply to teach
            </p>
          </div>
          <Card>
            <CardContent className="py-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading tuition posts...</p>
            </CardContent>
          </Card>
        </div>
      </TutorLayout>
    );
  }

  return (
    <TutorLayout>
      <div className="space-y-6">
        <div>
          <h1>Tuition Opportunities</h1>
          <p className="text-muted-foreground mt-2">
            Browse student requirements and apply to teach
          </p>
        </div>

        <div className="grid gap-4">
          {tuitionPosts.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">No tuition posts available at the moment. Check back later!</p>
              </CardContent>
            </Card>
          ) : (
            tuitionPosts.map((post) => {
              return (
                <Card key={post.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="flex items-center gap-2 flex-wrap">
                          <span>Student: {post.user.name}</span>
                          {post.tutorInfo.subjects.map(subject => (
                            <Badge key={subject} className="bg-blue-100 text-blue-700 hover:bg-blue-100">
                              {subject}
                            </Badge>
                          ))}
                          <Badge variant="outline" className="text-xs">
                            {post.tutorInfo.studentLevel}
                          </Badge>
                        </CardTitle>
                        <CardDescription className="mt-2">
                          {post.tutorInfo.addtionalDetails}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="size-4 text-muted-foreground" />
                        <span>{post.tutorInfo.availableAreas.join(', ')}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="size-4 text-muted-foreground" />
                        <span>{post.tutorInfo.preferredTimeForTutoring.join(', ')}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        {getModeIcon(post.tutorInfo.tutionModes)}
                        <span>{getModeText(post.tutorInfo.tutionModes)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="size-4 text-muted-foreground" />
                        <span>ID: {post.id}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        className="bg-blue-600 hover:bg-blue-700"
                        onClick={() => handleViewDetails(post.id)}
                      >
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </TutorLayout>
  );
}
