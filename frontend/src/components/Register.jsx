import React from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

function Register({ onRegister, error }) {
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [errorMessageNotSamePassword, setErrorNotSamePassword] =
    React.useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setErrorNotSamePassword("Passwords do not match");
      return;
    }

    setErrorNotSamePassword("");
    onRegister(username, password);
  };

  return (
    <div className="w-full">
      <Card className="w-full max-w-sm mx-auto gap-3 py-4">
        <CardHeader className="px-5 py-0">
          <CardTitle className="text-xl">Create an Account</CardTitle>
          <CardDescription className="text-xs">
            Register to start organizing your learning tasks.
          </CardDescription>
        </CardHeader>

        <CardContent className="px-5 py-0">
          <form onSubmit={handleSubmit} className="space-y-2.5">
            <div className="space-y-1">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="h-8"
                required
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-8"
                required
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setErrorNotSamePassword("");
                }}
                className="h-8"
                required
              />
            </div>

            {error && (
              <Alert variant="destructive" className="py-2">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {errorMessageNotSamePassword && (
              <Alert variant="destructive" className="py-2">
                <AlertDescription>
                  {errorMessageNotSamePassword}
                </AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="h-8 w-full">
              Sign Up
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default Register;
