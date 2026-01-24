import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import StudentLayout from './StudentLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { BookOpen, MapPin, Clock, Phone, Mail, User, ArrowLeft, GraduationCap } from 'lucide-react';
import { toast } from 'sonner';
import { getTuitionPostById, TuitionPost, getProfileImageUrl } from '../../api/userApi';
import Avatar from 'react-avatar';

export default function TutorPostDetails() {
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
                navigate('/student/tutors');
            } finally {
                setIsLoading(false);
            }
        };

        fetchPost();
    }, [id, navigate]);

    if (isLoading) {
        return (
            <StudentLayout>
                <div className="flex items-center justify-center min-h-[50vh]">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            </StudentLayout>
        );
    }

    if (!post) return null;

    return (
        <StudentLayout>
            <div className="mx-auto space-y-6">
                <Button
                    variant="ghost"
                    onClick={() => navigate('/student/tutors')}
                    className="mb-2 hover:bg-gray-100"
                >
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Tutors
                </Button>

                {/* Hero Section with Tutor Profile */}
                <Card className="border-2 shadow-lg">
                    <CardContent className="pt-6">
                        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                            <div className="flex-shrink-0">
                                <Avatar
                                    name={post.user.name}
                                    src={getProfileImageUrl(post.user.profilePicPath)}
                                    size="100"
                                    round={true}
                                    className="shadow-md"
                                />
                            </div>
                            <div className="flex-1 text-center sm:text-left">
                                <h1 className="text-3xl font-bold mb-2">{post.user.name}</h1>
                                <div className="flex flex-wrap gap-2 justify-center sm:justify-start mb-4">
                                    {post.tutorInfo.subjects.slice(0, 3).map(subject => (
                                        <Badge key={subject} className="bg-blue-100 text-blue-700 hover:bg-blue-100 text-sm px-3 py-1">
                                            {subject}
                                        </Badge>
                                    ))}
                                    {post.tutorInfo.subjects.length > 3 && (
                                        <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100 text-sm px-3 py-1">
                                            +{post.tutorInfo.subjects.length - 3} more
                                        </Badge>
                                    )}
                                </div>
                                {post.user.bio && (
                                    <p className="text-muted-foreground text-sm leading-relaxed bg-gray-50 p-4 rounded-lg">
                                        {post.user.bio}
                                    </p>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid gap-6">
                    {/* Contact Information */}
                    <Card className="border-2 shadow-md">
                        <CardHeader>
                            <CardTitle className="text-xl flex items-center gap-2">
                                <Phone className="size-6 text-blue-600" />
                                Contact Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="size-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                                        <Mail className="size-5 text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Email</p>
                                        <p className="font-medium text-sm break-all">{post.user.email}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="size-10 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
                                        <Phone className="size-5 text-green-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Phone</p>
                                        <p className="font-medium">{post.user.phoneNumber}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 border-2 border-green-200 rounded-lg p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
                                <div className="text-center sm:text-left">
                                    <p className="text-sm text-green-700 font-semibold mb-1">Ready to Connect?</p>
                                    <p className="text-lg font-bold text-green-900">
                                        {post.user.phoneNumber}
                                    </p>
                                </div>
                                <Button
                                    className="bg-green-600 hover:bg-green-700 shadow-md transition-all hover:shadow-lg"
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
                        </CardContent>
                    </Card>

                    {/* Teaching Details */}
                    <Card className="border-2 shadow-md">
                        <CardHeader>
                            <CardTitle className="text-xl flex items-center gap-2">
                                <BookOpen className="size-6 text-blue-600" />
                                Teaching Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div>
                                <p className="text-sm text-muted-foreground mb-3 font-semibold">Subjects Offered</p>
                                <div className="flex flex-wrap gap-2">
                                    {post.tutorInfo.subjects.map(subject => (
                                        <Badge key={subject} className="bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 hover:from-blue-200 hover:to-indigo-200 text-sm px-4 py-1.5 shadow-sm">
                                            <BookOpen className="size-3 mr-1" />
                                            {subject}
                                        </Badge>
                                    ))}
                                </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="flex items-start gap-3">
                                    <div className="size-10 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                                        <GraduationCap className="size-5 text-purple-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Student Level</p>
                                        <p className="font-semibold text-lg">{post.tutorInfo.studentLevel}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="size-10 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                                        <BookOpen className="size-5 text-orange-600" />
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

                                <div className="flex items-start gap-3">
                                    <div className="size-10 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
                                        <MapPin className="size-5 text-green-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Available Areas</p>
                                        <p className="font-medium">{post.tutorInfo.availableAreas.join(', ')}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="size-10 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
                                        <Clock className="size-5 text-indigo-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Preferred Time</p>
                                        <p className="font-medium">{post.tutorInfo.preferredTimeForTutoring.join(', ')}</p>
                                    </div>
                                </div>
                            </div>

                            {post.tutorInfo.addtionalDetails && (
                                <div className="pt-4 border-t">
                                    <p className="text-sm text-muted-foreground mb-2 font-semibold">Additional Details</p>
                                    <p className="font-medium bg-gradient-to-r from-gray-50 to-slate-50 p-4 rounded-lg border shadow-sm leading-relaxed">
                                        {post.tutorInfo.addtionalDetails}
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </StudentLayout>
    );
}
