import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentLayout from './StudentLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { BookOpen, MapPin, Clock, Search, Monitor, Home } from 'lucide-react';
import { toast } from 'sonner';
import { getTuitionPosts, TuitionPost } from '../../api/userApi';

const subjects = ['All', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'Computer Science', 'Sinhala', 'History', 'Geography'];
const studentLevels = ['All', 'Grade 1-5', 'Grade 6-9', 'Grade 10-11 (O/L)', 'Grade 12-13 (A/L)', 'University'];

export default function FindTutor() {
  const navigate = useNavigate();
  const [tutorPosts, setTutorPosts] = useState<TuitionPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [selectedArea, setSelectedArea] = useState('');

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
        toast.error(error.message || 'Failed to load tutors');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPosts();
  }, []);

  // Apply filters
  const filteredTutors = tutorPosts.filter(post => {
    // Search filter (name or subjects)
    const matchesSearch = searchQuery === '' ||
      post.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.tutorInfo.subjects.some(subject => subject.toLowerCase().includes(searchQuery.toLowerCase()));

    // Subject filter
    const matchesSubject = selectedSubject === 'All' ||
      post.tutorInfo.subjects.includes(selectedSubject);

    // Level filter
    const matchesLevel = selectedLevel === 'All' ||
      post.tutorInfo.studentLevel === selectedLevel;

    // Area filter
    const matchesArea = selectedArea === '' ||
      post.tutorInfo.availableAreas.some(area =>
        area.toLowerCase().includes(selectedArea.toLowerCase())
      );

    return matchesSearch && matchesSubject && matchesLevel && matchesArea;
  });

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
            <h1>Find Tutor</h1>
            <p className="text-muted-foreground mt-2">
              Search and filter tutors based on your requirements
            </p>
          </div>
          <Card>
            <CardContent className="py-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading tutors...</p>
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
          <h1>Find Tutor</h1>
          <p className="text-muted-foreground mt-2">
            Search and filter tutors based on your requirements
          </p>
        </div>

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          <aside className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="size-5" />
                  Filters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Search */}
                <div className="space-y-2">
                  <Label>Search</Label>
                  <Input
                    placeholder="Search by name or subject..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                {/* Subject Filter */}
                <div className="space-y-2">
                  <Label>Subject</Label>
                  <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {subjects.map(subject => (
                        <SelectItem key={subject} value={subject}>{subject}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Level Filter */}
                <div className="space-y-2">
                  <Label>Student Level</Label>
                  <Select value={selectedLevel} onValueChange={setSelectedLevel}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {studentLevels.map(level => (
                        <SelectItem key={level} value={level}>{level}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Area Filter */}
                <div className="space-y-2">
                  <Label>Area</Label>
                  <Input
                    placeholder="Enter area..."
                    value={selectedArea}
                    onChange={(e) => setSelectedArea(e.target.value)}
                  />
                </div>

                {/* Clear Filters */}
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedSubject('All');
                    setSelectedLevel('All');
                    setSelectedArea('');
                  }}
                >
                  Clear Filters
                </Button>
              </CardContent>
            </Card>
          </aside>

          {/* Tutors List */}
          <div className="lg:col-span-3 space-y-4">
            <div className="flex justify-between items-center">
              <p className="text-sm text-muted-foreground">
                Found {filteredTutors.length} tutor{filteredTutors.length !== 1 ? 's' : ''}
              </p>
            </div>

            {filteredTutors.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">No tutors found matching your criteria. Try adjusting your filters.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {filteredTutors.map((post) => (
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
                          </CardTitle>
                          <CardDescription className="mt-2">
                            {post.tutorInfo.addtionalDetails || 'No additional details provided'}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                        <div className="flex items-center gap-2 text-sm">
                          <BookOpen className="size-4 text-muted-foreground" />
                          <span>{post.tutorInfo.studentLevel}</span>
                        </div>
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
                      </div>
                      <Button
                        className="bg-blue-600 hover:bg-blue-700"
                        onClick={() => handleViewDetails(post.id)}
                      >
                        View Details
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </StudentLayout>
  );
}
