import { useState } from 'react';
import StudentLayout from './StudentLayout';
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
const areas = ['Colombo', 'Kandy', 'Galle', 'Negombo', 'Gampaha', 'Kurunegala', 'Matara', 'Anuradhapura'];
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
        toast.error('Please login to post a requirement');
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
      toast.success('Tuition requirement posted successfully!');
      setSubmitted(true);
    } catch (error: any) {
      console.error('Error posting tuition:', error);
      toast.error(error.message || 'Failed to post tuition requirement');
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
      <StudentLayout>
        <Card className="max-w-2xl mx-auto">
          <CardContent className="py-12 text-center">
            <div className="size-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="size-8 text-green-600" />
            </div>
            <h2 className="mb-2">Tuition Posted Successfully!</h2>
            <p className="text-muted-foreground mb-6">
              Your tuition requirement has been posted. Qualified tutors will be able to view and apply to your listing.
            </p>
            <div className="flex gap-2 justify-center">
              <Button onClick={handlePostAnother} className="bg-blue-600 hover:bg-blue-700">
                Post Another
              </Button>
              <Button variant="outline" onClick={() => window.location.href = '/student/tutors'}>
                Browse Tutors
              </Button>
            </div>
          </CardContent>
        </Card>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1>Post Tuition Requirement</h1>
          <p className="text-muted-foreground mt-2">
            Fill in the details and let qualified tutors apply
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="size-5" />
              Tuition Details
            </CardTitle>
            <CardDescription>
              Provide as much detail as possible to attract the right tutors
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="subject">Subjects * (Multi-select)</Label>
                  <ReactSelect
                    isMulti
                    options={subjects.map(s => ({ value: s, label: s }))}
                    value={formData.subjects.map(s => ({ value: s, label: s }))}
                    onChange={(selected: any) => setFormData({ ...formData, subjects: selected ? selected.map((s: any) => s.value) : [] })}
                    placeholder="Select subjects..."
                    className="react-select-container"
                    classNamePrefix="react-select"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="studentLevel">Student Level *</Label>
                  <Select value={formData.studentLevel} onValueChange={(value) => setFormData({ ...formData, studentLevel: value })}>
                    <SelectTrigger id="studentLevel">
                      <SelectValue placeholder="Select level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="grade-6-9">Grade 6-9</SelectItem>
                      <SelectItem value="ol">O/L (Grade 10-11)</SelectItem>
                      <SelectItem value="al">A/L (Grade 12-13)</SelectItem>
                      <SelectItem value="university">University Level</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="area">Area *</Label>
                  <Input
                    id="area"
                    placeholder="Enter your area"
                    value={formData.area}
                    onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="preferredTime">Preferred Time *</Label>
                  <Select value={formData.preferredTime} onValueChange={(value) => setFormData({ ...formData, preferredTime: value })}>
                    <SelectTrigger id="preferredTime">
                      <SelectValue placeholder="Select time" />
                    </SelectTrigger>
                    <SelectContent>
                      {preferredTimes.map(time => (
                        <SelectItem key={time} value={time}>
                          {time}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-3 max-w-2xl">
                <Label className="text-sm font-medium">Mode *</Label>

                <RadioGroup
                  value={formData.mode}
                  onValueChange={(value) =>
                    setFormData({ ...formData, mode: value })
                  }
                  className="space-y-2"
                >
                  {/* Online */}
                  <label
                    htmlFor="online"
                    className="flex items-center gap-3 rounded-md border p-3 cursor-pointer hover:bg-gray-50"
                  >
                    <RadioGroupItem value="online" id="online" />
                    <span className="text-sm">Online Classes</span>
                  </label>

                  {/* Home */}
                  <label
                    htmlFor="home"
                    className="flex items-center gap-3 rounded-md border p-3 cursor-pointer hover:bg-gray-50"
                  >
                    <RadioGroupItem value="home" id="home" />
                    <span className="text-sm">Home Visit</span>
                  </label>

                  {/* Both */}
                  <label
                    htmlFor="both"
                    className="flex items-center gap-3 rounded-md border p-3 cursor-pointer hover:bg-gray-50"
                  >
                    <RadioGroupItem value="both" id="both" />
                    <span className="text-sm">Either Online or Home</span>
                  </label>
                </RadioGroup>
              </div>


              <div className="space-y-2">
                <Label htmlFor="description">Additional Details (Optional)</Label>
                <Textarea
                  id="description"
                  placeholder="Describe any specific requirements, learning goals, or preferences..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={isLoading}>
                  {isLoading ? 'Posting...' : 'Post Requirement'}
                </Button>
                <Button type="button" variant="outline" onClick={() => window.history.back()}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </StudentLayout>
  );
}
