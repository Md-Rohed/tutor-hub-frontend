import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import TutorLayout from './TutorLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { BookOpen, MapPin, Clock, Calendar, Phone, Mail, User, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { getTuitionPostById, TuitionPost } from '../../api/userApi';

export default function TuitionPostDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [post, setPost] = useState<TuitionPost | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchPost = async () => {
            if (!id) return;
            try {
                setIsLoading(true);
                const data = await getTuitionPostById(Number(id));
                setPost(data);
            } catch (error: any) {
                console.error('Error fetching post details:', error);
                toast.error(error.message || 'Failed to load post details');
                navigate('/tutor/tuition-feed');
            } finally {
                setIsLoading(false);
            }
        };

        fetchPost();
    }, [id, navigate]);

    if (isLoading) {
        return (
            <TutorLayout>
                <div className="flex items-center justify-center min-h-[50vh]">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            </TutorLayout>
        );
    }

    if (!post) return null;

    return (
        <TutorLayout>
            <div className="max-w-4xl mx-auto space-y-6">
                <Button
                    variant="ghost"
                    onClick={() => navigate('/tutor/tuition-feed')}
                    className="mb-4"
                >
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Feed
                </Button>

                <div className="flex flex-col gap-2">
                    <h1 className="text-3xl font-bold">Tuition Requirement Details</h1>
                    <p className="text-muted-foreground">
                        Post ID: {post.id} • Posted by {post.user.name}
                    </p>
                </div>

                <div className="grid gap-6">
                    {/* Student Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-xl flex items-center gap-2">
                                <User className="size-6 text-blue-600" />
                                Student Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-muted-foreground">Name</p>
                                    <p className="font-semibold text-lg">{post.user.name}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Email</p>
                                    <p className="font-medium flex items-center gap-2">
                                        <Mail className="size-4" />
                                        {post.user.email}
                                    </p>
                                </div>
                            </div>

                            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6 flex flex-col items-center sm:items-start sm:flex-row justify-between gap-4">
                                <div>
                                    <p className="text-sm text-blue-700 font-semibold mb-1">Contact Number</p>
                                    <p className="text-2xl font-black text-blue-900 flex items-center gap-2">
                                        <Phone className="size-6" />
                                        {post.user.phoneNumber}
                                    </p>
                                </div>
                                <Button
                                    className="bg-blue-600 hover:bg-blue-700 h-full"
                                    size="lg"
                                    onClick={() => {
                                        navigator.clipboard.writeText(post.user.phoneNumber);
                                        toast.success('Phone number copied to clipboard!');
                                    }}
                                >
                                    <Phone className="size-4 mr-2" />
                                    Copy Number
                                </Button>
                            </div>

                            {post.user.bio && (
                                <div>
                                    <p className="text-sm text-muted-foreground">Bio</p>
                                    <p className="font-medium bg-gray-50 p-4 rounded-md">{post.user.bio}</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Tuition Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-xl flex items-center gap-2">
                                <BookOpen className="size-6 text-blue-600" />
                                Tuition Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div>
                                <p className="text-sm text-muted-foreground mb-2">Subjects</p>
                                <div className="flex flex-wrap gap-2">
                                    {post.tutorInfo.subjects.map(subject => (
                                        <Badge key={subject} className="bg-blue-100 text-blue-700 hover:bg-blue-100 text-md px-3 py-1">
                                            {subject}
                                        </Badge>
                                    ))}
                                </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <p className="text-sm text-muted-foreground">Student Level</p>
                                        <p className="font-semibold text-lg">{post.tutorInfo.studentLevel}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Teaching Mode</p>
                                        <div className="flex flex-wrap gap-1 mt-1">
                                            {post.tutorInfo.tutionModes.map(mode => (
                                                <Badge key={mode} variant="outline" className="text-sm">{mode}</Badge>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <p className="text-sm text-muted-foreground mb-1">Preferred Areas</p>
                                        <div className="flex items-center gap-2">
                                            <MapPin className="size-5 text-muted-foreground" />
                                            <span className="font-medium">{post.tutorInfo.availableAreas.join(', ')}</span>
                                        </div>
                                    </div>

                                    <div>
                                        <p className="text-sm text-muted-foreground mb-1">Preferred Time</p>
                                        <div className="flex items-center gap-2">
                                            <Clock className="size-5 text-muted-foreground" />
                                            <span className="font-medium">{post.tutorInfo.preferredTimeForTutoring.join(', ')}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {post.tutorInfo.addtionalDetails && (
                                <div>
                                    <p className="text-sm text-muted-foreground mb-2">Additional Details</p>
                                    <p className="font-medium bg-gray-50 p-4 rounded-lg border">{post.tutorInfo.addtionalDetails}</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </TutorLayout>
    );
}
