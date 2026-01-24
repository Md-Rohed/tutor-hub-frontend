import { useState } from 'react';
import TutorLayout from './TutorLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { FileText, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import ReactSelect from 'react-select';
import { postTuitionRequirement } from '../../api/userApi';

const subjects = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'Computer Science', 'Sinhala', 'History', 'Geography'];
const preferredTimes = ['Mornings', 'Afternoons', 'Evenings', 'Flexible'];

export default function PostTuition() {
    const [formData, setFormData] = useState({
        subjects: [] as string[],
        area: '',
        preferredTime: '',
        mode: 'online',
        description: '',
        studentLevel: ''
    });

    const [submitted, setSubmitted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (formData.subjects.length === 0 || !formData.area || !formData.preferredTime || !formData.studentLevel) {
            toast.error('Please fill in all required fields');
            return;
        }

        try {
            setIsLoading(true);
            const currentUserStr = localStorage.getItem('currentUser');
            if (!currentUserStr) {
                toast.error('Please login to post a tuition offer');
                return;
            }
            const currentUser = JSON.parse(currentUserStr);

            // Map to API format
            const apiPayload = {
                user: {
                    id: currentUser.id
                },
                tutorInfo: {
                    subjects: formData.subjects,
                    studentLevel: formData.studentLevel,
                    availableAreas: [formData.area],
                    preferredTimeForTutoring: [formData.preferredTime],
                    tutionModes: formData.mode === 'both' ? ['Online', 'Home'] : [formData.mode === 'online' ? 'Online' : 'Home'],
                    addtionalDetails: formData.description || "No additional details"
                }
            };

            await postTuitionRequirement(apiPayload);
            toast.success('Tuition offer posted successfully!');
            setSubmitted(true);
        } catch (error: any) {
            console.error('Error posting tuition:', error);
            toast.error(error.message || 'Failed to post tuition offer');
        } finally {
            setIsLoading(false);
        }
    };

    const handlePostAnother = () => {
        setFormData({
            subjects: [],
            area: '',
            preferredTime: '',
            mode: 'online',
            description: '',
            studentLevel: ''
        });
        setSubmitted(false);
    };

    if (submitted) {
        return (
            <TutorLayout>
                <Card className="max-w-2xl mx-auto">
                    <CardContent className="py-12 text-center">
                        <div className="size-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                            <CheckCircle className="size-8 text-green-600" />
                        </div>
                        <h2 className="mb-2">Tuition Offer Posted Successfully!</h2>
                        <p className="text-muted-foreground mb-6">
                            Your tuition offer has been posted. Students looking for tutors will be able to view and contact you.
                        </p>
                        <div className="flex gap-2 justify-center">
                            <Button onClick={handlePostAnother} className="bg-blue-600 hover:bg-blue-700">
                                Post Another Offer
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </TutorLayout>
        );
    }

    return (
        <TutorLayout>
            <div className="mx-auto space-y-6">
                <div>
                    <h1>Post Tuition Offer</h1>
                    <p className="text-muted-foreground mt-2">
                        Share your teaching availability and expertise with students
                    </p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <FileText className="size-5" />
                            Tuition Details
                        </CardTitle>
                        <CardDescription>
                            Fill in the details about the subjects and levels you can teach
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Subjects - Multi-select */}
                            <div className="space-y-2">
                                <Label>Subjects I Can Teach *</Label>
                                <ReactSelect
                                    isMulti
                                    options={subjects.map(s => ({ value: s, label: s }))}
                                    value={formData.subjects.map(s => ({ value: s, label: s }))}
                                    onChange={(selected) => {
                                        setFormData({ ...formData, subjects: selected ? selected.map(s => s.value) : [] });
                                    }}
                                    className="basic-multi-select"
                                    classNamePrefix="select"
                                    placeholder="Select subjects you can teach..."
                                />
                            </div>

                            {/* Student Level */}
                            <div className="space-y-2">
                                <Label htmlFor="studentLevel">Student Level *</Label>
                                <Select
                                    value={formData.studentLevel}
                                    onValueChange={(value) => setFormData({ ...formData, studentLevel: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select student level" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Grade 1-5">Grade 1-5</SelectItem>
                                        <SelectItem value="Grade 6-9">Grade 6-9</SelectItem>
                                        <SelectItem value="Grade 10-11 (O/L)">Grade 10-11 (O/L)</SelectItem>
                                        <SelectItem value="Grade 12-13 (A/L)">Grade 12-13 (A/L)</SelectItem>
                                        <SelectItem value="University">University</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Area - Text Input */}
                            <div className="space-y-2">
                                <Label htmlFor="area">Available Area *</Label>
                                <Input
                                    id="area"
                                    placeholder="e.g., Colombo, Kandy, etc."
                                    value={formData.area}
                                    onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                                />
                            </div>

                            {/* Preferred Time */}
                            <div className="space-y-2">
                                <Label htmlFor="preferredTime">Preferred Time *</Label>
                                <Select
                                    value={formData.preferredTime}
                                    onValueChange={(value) => setFormData({ ...formData, preferredTime: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select preferred time" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {preferredTimes.map(time => (
                                            <SelectItem key={time} value={time}>{time}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Teaching Mode */}
                            <div className="space-y-2">
                                <Label className="text-sm font-medium">Teaching Mode *</Label>

                                <RadioGroup
                                    value={formData.mode}
                                    onValueChange={(value) => setFormData({ ...formData, mode: value })}
                                    className="flex flex-wrap gap-2"
                                >
                                    <div className="flex items-center">
                                        <RadioGroupItem value="online" id="online" className="peer sr-only" />
                                        <Label
                                            htmlFor="online"
                                            className="cursor-pointer rounded-full border bg-gray-50 px-3 py-1 text-xs font-medium text-gray-700
                   hover:bg-gray-100 peer-data-[state=checked]:bg-blue-600 peer-data-[state=checked]:text-white
                   peer-data-[state=checked]:border-blue-600"
                                        >
                                            Online
                                        </Label>
                                    </div>

                                    <div className="flex items-center">
                                        <RadioGroupItem value="home" id="home" className="peer sr-only" />
                                        <Label
                                            htmlFor="home"
                                            className="cursor-pointer rounded-full border bg-gray-50 px-3 py-1 text-xs font-medium text-gray-700
                   hover:bg-gray-100 peer-data-[state=checked]:bg-blue-600 peer-data-[state=checked]:text-white
                   peer-data-[state=checked]:border-blue-600"
                                        >
                                            Home Visit
                                        </Label>
                                    </div>

                                    <div className="flex items-center">
                                        <RadioGroupItem value="both" id="both" className="peer sr-only" />
                                        <Label
                                            htmlFor="both"
                                            className="cursor-pointer rounded-full border bg-gray-50 px-3 py-1 text-xs font-medium text-gray-700
                   hover:bg-gray-100 peer-data-[state=checked]:bg-blue-600 peer-data-[state=checked]:text-white
                   peer-data-[state=checked]:border-blue-600"
                                        >
                                            Both
                                        </Label>
                                    </div>
                                </RadioGroup>
                            </div>

                            {/* Additional Details */}
                            <div className="space-y-2">
                                <Label htmlFor="description">Additional Details</Label>
                                <Textarea
                                    id="description"
                                    placeholder="Share your qualifications, experience, teaching style, or any other relevant information..."
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows={4}
                                />
                            </div>

                            <Button
                                type="submit"
                                className="w-full bg-blue-600 hover:bg-blue-700"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Posting...' : 'Post Tuition Offer'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </TutorLayout>
    );
}
