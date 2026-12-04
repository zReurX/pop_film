'use client'
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";

function BackLink() {
    const router = useRouter()
    return (
        <Button onClick={() => router.back()}
            className="fixed z-50 cursor-pointer top-6 left-6 text-4xl">
            <ChevronLeft />
        </Button>
    )
}

export default BackLink