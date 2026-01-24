import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { GraduationCap, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { loginUser } from "../api/userApi";

export default function Login() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.username || !formData.password) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsLoading(true);

    try {
      // Call the login API
      const response = await loginUser({
        username: formData.username,
        password: formData.password,
      });

      // Store user data in localStorage
      console.log("Login: API Response:", response);
      localStorage.setItem("currentUser", JSON.stringify(response));

      // Store token if provided
      if (response.token) {
        localStorage.setItem("authToken", response.token);
      }

      // Verify storage
      const stored = localStorage.getItem("currentUser");
      console.log("Login: Stored in localStorage:", stored);
      console.log("Login: Parsed stored data:", JSON.parse(stored || "{}"));

      toast.success("Login successful!");

      // Redirect based on role
      const role = response?.role?.toLowerCase();
      console.log("Login: Role from response:", response.role);
      console.log("Login: Role lowercase:", role);

      if (role === "student") {
        console.log("Login: Navigating to /student/dashboard");
        navigate("/student/dashboard");
      } else if (role === "tutor") {
        console.log("Login: Navigating to /tutor/dashboard");
        navigate("/tutor/dashboard");
      } else {
        console.log("Login: Role not recognized, navigating to /");
        navigate("/");
      }
    } catch (error: any) {
      toast.error(error.message || "Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-12 px-4 flex items-center">
      <div className="container mx-auto max-w-md">
        {/* Header */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <GraduationCap className="size-10 text-blue-600" />
          <span className="text-3xl font-semibold">TutorHub</span>
        </div>

        <Card className="border-2">
          <CardHeader>
            <CardTitle>Welcome Back</CardTitle>
            <CardDescription>Login to your TutorHub account</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Email</Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder="your.email@example.com"
                    value={formData.username}
                    onChange={(e) =>
                      setFormData({ ...formData, username: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-medium">
                    Password
                  </Label>

                  <div className="flex items-center gap-2 rounded-xl border bg-background px-3 h-11 focus-within:ring-2 focus-within:ring-blue-500">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                      required
                      className="h-full border-0 p-0 focus-visible:ring-0"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(v => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="text-muted-foreground hover:text-foreground transition"
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>

              </div>

              <Button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700"
                disabled={isLoading}
              >
                {isLoading ? "Logging in..." : "Login"}
              </Button>

              <div className="text-center text-sm text-muted-foreground">
                Don't have an account?{" "}
                <button
                  type="button"
                  onClick={() => navigate("/register")}
                  className="text-blue-600 hover:underline"
                >
                  Register here
                </button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
