"use client";
import { CheckCircle, XCircle, Clock, AlertCircle } from "lucide-react";

export default function GetStatusIcon(status: string) {
    switch (status) {
        case 'active':
            return <CheckCircle className="w-4 h-4" />;
        case 'pending':
            return <Clock className="w-4 h-4" />;
        case 'inactive':
            return <XCircle className="w-4 h-4" />;
        default:
            return <AlertCircle className="w-4 h-4" />;
    }
}