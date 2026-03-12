'use client'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import Link from "next/link"
import React, { useEffect, useState } from "react"


function SideBar() {

  const [hasMounted, setHasMounted] = useState(false);
  const { toggleSidebar } = useSidebar();

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const links = [
    { path: '/', name: 'Home' },
    { path: '/movie', name: 'Film' },
    { path: '/tv', name: 'Serie TV' },
  ]

  if (!hasMounted) {
    return (
      <div className="group peer text-sidebar-foreground hidden md:block" data-slot="sidebar">
        <div className="relative w-[16rem] bg-transparent" data-slot="sidebar-gap" />
      </div>
    );
  }

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarMenu>
          {links.map((link, index) => (
            <SidebarMenuItem key={index}>
              <SidebarMenuButton onClick={toggleSidebar} asChild>
                <Link href={link.path}>
                  {link.name}
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  )
}

export default SideBar