"use client";

import { useState } from "react";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";

const SAMPLE_ACCOUNTS = [
  { id: "1", name: "Rox Data Corp.", icon: "💼" },
  { id: "2", name: "Acme Inc.", icon: "🏢" },
  { id: "3", name: "Tech Solutions Ltd.", icon: "💻" },
  { id: "4", name: "Global Enterprises", icon: "🌍" },
];

export function AccountSelector() {
  const [selectedAccount, setSelectedAccount] = useState(SAMPLE_ACCOUNTS[0]?.id);

  return (
    <Select value={selectedAccount} onValueChange={setSelectedAccount}>
      <SelectTrigger className="w-[200px] border-input bg-card">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {SAMPLE_ACCOUNTS.map((account) => (
          <SelectItem key={account.id} value={account.id}>
            <div className="flex items-center gap-2">
              <span>{account.icon}</span>
              <span>{account.name}</span>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

