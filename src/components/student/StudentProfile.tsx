import { useState, useEffect, useRef } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { User, Phone, Camera } from 'lucide-react';
import { toast } from 'sonner';
import Avatar from 'react-avatar';
import { getUserById, updateUserProfile, getProfileImageUrl } from '../../api/userApi';
import StudentLayout from './StudentLayout';

export default function StudentProfile() {
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [user, setUser] = useState<any>(null);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState({
        name: '',
        bio: '',
        phone: ''
    });

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                setIsLoading(true);
                const currentUser = localStorage.getItem('currentUser');

                if (!currentUser) {
                    toast.error('Please login to view your profile');
                    return;
                }

                const parsed = JSON.parse(currentUser);
                const userId = parsed.id;

                // Fetch user data from API
                const userData = await getUserById(userId);
                console.log('Fetched user data:', userData);

                // Map API response to component state
                const mappedUser = {
                    ...userData,
                    bio: userData.bio || '',
                    phone: userData.phoneNumber || '',
                    profilePic: userData.profilePicPath || ''
                };

                setUser(mappedUser);
                setFormData({
                    name: mappedUser.name || '',
                    bio: mappedUser.bio || '',
                    phone: mappedUser.phone || ''
                });
            } catch (error: any) {
                console.error('Error fetching user data:', error);
                toast.error(error.message || 'Failed to load profile');
            } finally {
                setIsLoading(false);
            }
        };

        fetchUserData();
    }, []);

    const validatePhoneNumber = (phone: string): boolean => {
        if (!phone) return true; // Phone is optional in profile update
        // Bangladesh phone number pattern: +880 followed by 10 digits
        const phoneRegex = /^\+880\s?1[3-9]\d{8}$/;
        return phoneRegex.test(phone.replace(/\s/g, ''));
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = async () => {
        // Validate phone number if provided
        if (formData.phone && !validatePhoneNumber(formData.phone)) {
            toast.error('Please enter a valid Bangladesh phone number (e.g., +880 1712345678)');
            return;
        }

        try {
            setIsLoading(true);

            const currentUser = localStorage.getItem('currentUser');
            if (!currentUser) {
                toast.error('Please login to update your profile');
                return;
            }

            const parsed = JSON.parse(currentUser);
            const userId = parsed.id;

            // Prepare payload for student
            const payload: any = {
                name: formData.name,
                phoneNumber: formData.phone,
                bio: formData.bio,
                role: 'STUDENT'
            };

            // Call API with image file
            const updatedData = await updateUserProfile(userId, payload, imageFile);
            console.log('Profile updated:', updatedData);

            // Update localStorage with new data
            const updatedUser = {
                ...parsed,
                ...updatedData,
                bio: updatedData.bio || '',
                phone: updatedData.phoneNumber || '',
                profilePic: updatedData.profilePicPath || ''
            };

            localStorage.setItem('currentUser', JSON.stringify(updatedUser));
            setUser(updatedUser);
            setIsEditing(false);
            setImagePreview(null);
            toast.success('Profile updated successfully!');
        } catch (error: any) {
            console.error('Error updating profile:', error);
            toast.error(error.message || 'Failed to update profile');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCancel = () => {
        // Reset form to current user data
        if (user) {
            setFormData({
                name: user.name || '',
                bio: user.bio || '',
                phone: user.phone || ''
            });
        }
        setIsEditing(false);
    };

    if (isLoading) {
        return (
            <StudentLayout>
                <div className="flex items-center justify-center min-h-[400px]">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                        <p className="mt-4 text-muted-foreground">Loading profile...</p>
                    </div>
                </div>
            </StudentLayout>
        );
    }

    if (!user) {
        return (
            <StudentLayout>
                <Card className="w-full max-w-md mx-auto">
                    <CardContent className="pt-6">
                        <p className="text-center text-muted-foreground">No profile data found</p>
                    </CardContent>
                </Card>
            </StudentLayout>
        );
    }

    return (
        <StudentLayout>
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold">My Profile</h1>
                        <p className="text-muted-foreground">Manage your personal information</p>
                    </div>
                    {!isEditing && (
                        <Button onClick={() => setIsEditing(true)} className="bg-blue-600 hover:bg-blue-700">
                            Edit Profile
                        </Button>
                    )}
                </div>

                {isEditing ? (
                    <Card>
                        <CardHeader>
                            <CardTitle>Edit Profile Information</CardTitle>
                            <CardDescription>Update your details below</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form className="space-y-6">
                                <div className="flex flex-col items-center gap-4 mb-6">
                                    <div className="relative group">
                                        <Avatar
                                            name={formData.name || user.name}
                                            src={imagePreview || getProfileImageUrl(user.profilePic)}
                                            size="100"
                                            round={true}
                                            className="cursor-pointer shadow-md transition-opacity group-hover:opacity-90"
                                            onClick={() => fileInputRef.current?.click()}
                                        />
                                        <div className="absolute bottom-0 right-0 bg-blue-600 p-2 rounded-full text-white cursor-pointer hover:bg-blue-700 transition-colors shadow-sm" onClick={() => fileInputRef.current?.click()}>
                                            <Camera className="size-4" />
                                        </div>
                                    </div>
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        className="hidden"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                    />
                                    <p className="text-sm text-muted-foreground">Click image to upload new picture</p>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="name">Full Name</Label>
                                    <Input
                                        id="name"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="phone">Phone Number</Label>
                                    <Input
                                        id="phone"
                                        placeholder="+880 1712345678"
                                        value={formData.phone}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            // Ensure +880 prefix is always present if user is typing
                                            if (value.startsWith('+880') || value === '') {
                                                setFormData({ ...formData, phone: value });
                                            } else if (value.length < 5 && formData.phone.startsWith('+880')) {
                                                // If user tries to delete prefix, reset to +880 
                                                setFormData({ ...formData, phone: '+880 ' });
                                            }
                                        }}
                                        onFocus={(e) => {
                                            // If empty, set to +880 prefix
                                            if (!e.target.value) {
                                                setFormData({ ...formData, phone: '+880 ' });
                                                setTimeout(() => e.target.setSelectionRange(5, 5), 0);
                                            } else if (e.target.value === '+880 ') {
                                                setTimeout(() => e.target.setSelectionRange(5, 5), 0);
                                            }
                                        }}
                                        pattern="^\+880\s?1[3-9]\d{8}$"
                                        title="Please enter a valid Bangladesh phone number (e.g., +880 1712345678)"
                                    />
                                    <p className="text-xs text-muted-foreground">Format: +880 1XXXXXXXXX</p>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="bio">Bio / About Me</Label>
                                    <Textarea
                                        id="bio"
                                        placeholder="Tell us about yourself, your interests, and learning goals..."
                                        value={formData.bio}
                                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                        rows={4}
                                    />
                                </div>

                                <div className="flex gap-2">
                                    <Button type="button" onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">
                                        Save Changes
                                    </Button>
                                    <Button type="button" variant="outline" onClick={handleCancel}>
                                        Cancel
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        {/* Profile Header Card */}
                        <Card className="border-2">
                            <CardContent className="pt-6">
                                <div className="flex items-start gap-6">
                                    <div className="rounded-full flex items-center justify-center shadow-lg">
                                        <Avatar
                                            name={user.name}
                                            src={getProfileImageUrl(user.profilePic)}
                                            size="80"
                                            round={true}
                                        />
                                    </div>
                                    <div className="flex-1">
                                        <h2 className="text-2xl font-bold mb-1">{user.name}</h2>
                                        <p className="text-muted-foreground mb-4">Student</p>

                                        <div className="flex flex-wrap gap-4">
                                            {user.phone && (
                                                <div className="flex items-center gap-2 text-sm">
                                                    <div className="size-8 rounded-lg bg-blue-100 flex items-center justify-center">
                                                        <Phone className="size-4 text-blue-600" />
                                                    </div>
                                                    <span>{user.phone}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* About Me Card */}
                        {user.bio && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <User className="size-5" />
                                        About Me
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-muted-foreground leading-relaxed">{user.bio}</p>
                                </CardContent>
                            </Card>
                        )}

                        {/* Contact Information Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Contact Information</CardTitle>
                                <CardDescription>How to reach me</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {user.phone && (
                                        <div className="flex items-center gap-3">
                                            <div className="size-10 rounded-lg bg-blue-100 flex items-center justify-center">
                                                <Phone className="size-5 text-blue-600" />
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">Phone</p>
                                                <p className="font-medium">{user.phone}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </>
                )}
            </div>
        </StudentLayout>
    );
}
