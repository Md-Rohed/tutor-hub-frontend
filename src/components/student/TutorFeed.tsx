import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentLayout from './StudentLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { BookOpen, MapPin, Clock, Calendar, Monitor, Home, Phone } from 'lucide-react';
import { toast } from 'sonner';
import { getTuitionPosts, TuitionPost } from '../../api/userApi';

export default function TutorFeed() {
  const navigate = useNavigate();
  const [tutorPosts, setTutorPosts] = useState<TuitionPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setIsLoading(true);
        const posts = await getTuitionPosts();
        // Filter to show only tutor posts (where user role is TUTOR)
        const tutorOnlyPosts = posts.filter(post => post.user.role === 'TUTOR');
        setTutorPosts(tutorOnlyPosts);
      } catch (error: any) {
        console.error('Error fetching tutor posts:', error);
        toast.error(error.message || 'Failed to load tutor posts');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPosts();
  }, []);

  const handleViewDetails = (postId: number) => {
    navigate(`/student/tutor/${postId}`);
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
      <StudentLayout>
        <div className="space-y-6">
          <div>
            <h1>Browse Tutors</h1>
            <p className="text-muted-foreground mt-2">
              Find qualified tutors offering their services
            </p>
          </div>
          <Card>
            <CardContent className="py-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading tutor posts...</p>
            </CardContent>
          </Card>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1>Browse Tutors</h1>
          <p className="text-muted-foreground mt-2">
            Find qualified tutors offering their services
          </p>
        </div>

        <div className="grid gap-4">
          {tutorPosts.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">No tutor posts available at the moment. Check back later!</p>
              </CardContent>
            </Card>
          ) : (
            tutorPosts.map((post) => {
              return (
                <Card key={post.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="flex items-center gap-2 flex-wrap">
                          <span>{post.user.name}</span>
                          {post.tutorInfo.subjects.map(subject => (
                            <Badge key={subject} className="bg-green-100 text-green-700 hover:bg-green-100">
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
                      <div className="flex items-center">
                        <span className="inline-flex items-center gap-2 rounded-full border bg-gray-50 px-3 py-1 text-xs font-medium text-gray-700">
                          {/* icon */}
                          {post.tutorInfo.tutionModes.includes("Online") && post.tutorInfo.tutionModes.includes("Home") ? (
                            <>
                              <Monitor className="size-3.5" />
                              <Home className="size-3.5 -ml-1" />
                            </>
                          ) : post.tutorInfo.tutionModes.includes("Online") ? (
                            <Monitor className="size-3.5" />
                          ) : post.tutorInfo.tutionModes.includes("Home") ? (
                            <Home className="size-3.5" />
                          ) : (
                            <span className="h-2 w-2 rounded-full bg-gray-400" />
                          )}

                          {/* text */}
                          <span>
                            {post.tutorInfo.tutionModes.includes("Online") && post.tutorInfo.tutionModes.includes("Home")
                              ? "Flexible"
                              : post.tutorInfo.tutionModes.includes("Online")
                                ? "Online"
                                : post.tutorInfo.tutionModes.includes("Home")
                                  ? "Home Visit"
                                  : "Flexible"}
                          </span>
                        </span>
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
    </StudentLayout>
  );
}
