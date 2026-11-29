"use client"

import { Loader2, RefreshCwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { useEffect, useState } from "react"
import { FormErrors } from "@/definitions"
import { userAuthStore } from "@/store/store"
import { toast } from "@/components/ui/toast"
import { useRouter } from "next/navigation"
import { userService } from "@/services/users"

const VerifyEmail = () => {
  const [mounted, setMounted] = useState(false)
  const router = useRouter()
  const { user, updateUser } = userAuthStore()
  const [code, setCode] = useState("")
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})

  const verifyEmail = async () => {
    if (!user) return
    try {
      setLoading(true)
      const response = await userService.verifyEmail({ code })
      if (response.ok) {
        const data = await response.json()
        toast.add({
          type: "success",
          description: data.message,
        })
        user.emailVerified = true
        updateUser(user)
        router.push("/dashboard")
      } else {
        const data = await response.json()
        setErrors(data.errors)
        toast.add({
          type: "error",
          description: data.errors.message,
        })
      }
    } catch (error) {
      console.error("Unable to verify your email: ", error)
    } finally {
      setLoading(false)
    }
  }

  const resendVerification = async () => {
    try {
      setLoading(true)
      const response = await userService.resendVerification()
      if (response.ok) {
        const data = await response.json()
        toast.add({
          type: "success",
          description: data.message,
        })
        setCode("")
      }
    } catch (error) {
      console.error("Unable to resend verification: ", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user?.emailVerified) {
      toast.add({
        type: "warning",
        description: "Your email is already verified",
      })
      router.push("/dashboard")
    } else {
      setMounted(true)
    }
  }, [])

  if (!mounted) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background">
        <Loader2
          className="size-8 animate-spin text-primary"
          aria-label="Loading"
        />
      </div>
    )
  }
  return (
    <Card className="mx-auto max-w-md">
      <CardHeader>
        <CardTitle>Verify your email</CardTitle>
        <CardDescription>
          Enter the verification code we sent to your email address:{" "}
          <span className="font-medium">{user?.email}</span>.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Field>
          <div className="flex items-center justify-between">
            <FieldLabel htmlFor="otp-verification">
              Verification code
            </FieldLabel>
            <Button variant="outline" size="xs" onClick={resendVerification}>
              <RefreshCwIcon />
              Resend Code
            </Button>
          </div>
          <InputOTP
            maxLength={6}
            id="otp-verification"
            required
            value={code}
            onChange={(c) => {
              const digit = parseInt(c)
              if (!isNaN(digit)) setCode(c)
            }}
          >
            <InputOTPGroup className="*:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-11 *:data-[slot=input-otp-slot]:text-xl">
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
            </InputOTPGroup>
            <InputOTPSeparator className="mx-2" />
            <InputOTPGroup className="*:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-11 *:data-[slot=input-otp-slot]:text-xl">
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
          <FieldDescription>
            <a href="#">I no longer have access to this email address.</a>
          </FieldDescription>
        </Field>
      </CardContent>
      <CardFooter>
        <Field>
          <Button
            type="submit"
            className="w-full"
            onClick={verifyEmail}
            disabled={loading || !code || !(code.length === 6)}
          >
            {loading && <Loader2 className="animate-spin" />}
            Verify
          </Button>
          <div className="text-sm text-muted-foreground">
            Having trouble signing in?{" "}
            <a
              href="#"
              className="underline underline-offset-4 transition-colors hover:text-primary"
            >
              Contact support
            </a>
          </div>
        </Field>
      </CardFooter>
    </Card>
  )
}

export default VerifyEmail
