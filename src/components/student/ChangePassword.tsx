import { useState } from 'react';
import StudentLayout from './StudentLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { updatePassword } from '../../api/userApi';

export default function ChangePassword() {
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Get user ID from localStorage
        const currentUserStr = localStorage.getItem('currentUser');
        if (!currentUserStr) {
            toast.error('Please login to change password');
            return;
        }
        const currentUser = JSON.parse(currentUserStr);

        // Validation
        if (!newPassword || !confirmPassword) {
            toast.error('Please fill in all fields');
            return;
        }

        if (newPassword.length < 8) {
            toast.error('Password must be at least 8 characters long');
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        try {
            setIsLoading(true);
            await updatePassword(currentUser.id, newPassword);
            toast.success('Password updated successfully!');

            // Clear form
            setNewPassword('');
            setConfirmPassword('');
        } catch (error: any) {
            console.error('Error updating password:', error);
            toast.error(error.message || 'Failed to update password');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <StudentLayout>
            <div className=" mx-auto space-y-6">
                <div>
                    <h1>Change Password</h1>
                    <p className="text-muted-foreground mt-2">
                        Update your password to keep your account secure
                    </p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Lock className="size-5" />
                            Update Password
                        </CardTitle>
                        <CardDescription>
                            Enter your new password below
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* New Password */}
                            <div className="space-y-2">
                                <Label htmlFor="newPassword">New Password *</Label>

                                <div className="flex items-center rounded-md border bg-gray-100 overflow-hidden">
                                    <button
                                        type="button"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                        className="h-10 px-3 flex items-center justify-center border-r text-muted-foreground hover:text-foreground"
                                        aria-label="Toggle password visibility"
                                    >
                                        {showNewPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                    </button>

                                    <Input
                                        id="newPassword"
                                        type={showNewPassword ? "text" : "password"}
                                        placeholder="Enter new password"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
                                    />
                                </div>

                                <p className="text-sm text-muted-foreground">
                                    Password must be at least 8 characters long
                                </p>
                            </div>



                            {/* Confirm Password */}
                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">Confirm New Password *</Label>

                                <div className="flex items-center rounded-md border bg-gray-100 overflow-hidden">
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="h-10 px-3 flex items-center justify-center border-r text-muted-foreground hover:text-foreground"
                                        aria-label="Toggle password visibility"
                                    >
                                        {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                    </button>

                                    <Input
                                        id="confirmPassword"
                                        type={showConfirmPassword ? "text" : "password"}
                                        placeholder="Confirm new password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
                                    />
                                </div>
                            </div>



                            <Button
                                type="submit"
                                className="w-full bg-blue-600 hover:bg-blue-700"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Updating...' : 'Update Password'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </StudentLayout>
    );
}
