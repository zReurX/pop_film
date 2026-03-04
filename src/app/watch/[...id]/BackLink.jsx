'use client'
import { IoMdArrowRoundBack } from "react-icons/io";

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button";

function BackLink() {
    const router = useRouter()
    return (
        <Button onClick={() => router.back()}
            className="fixed z-50 cursor-pointer top-6 left-6 text-4xl">
            <IoMdArrowRoundBack />
        </Button>
    )
}

export default BackLink