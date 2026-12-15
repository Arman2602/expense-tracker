
import { Database, Download, Upload } from "lucide-react";
import { exportData, importData } from "../../utils/dataManagement";
import useTransactions from "../../hooks/useTransactions";
import { useBudgets } from "../../hooks/useBudget";
import { useRef } from "react";
import { toast } from "sonner";
import api from "../../services/api";

const DataManagementCard = () => {
    const { refreshTransactions } = useTransactions();
    const { refreshBudgets } = useBudgets();

    const fileInputRef = useRef(null);

    const handleImportClick = () => {
        fileInputRef.current.click();
    };

    const handleSelectFile = async (e) => {
        const file = e.target.files[0];

        if (!file) return;

        try {
            const { transactions, budgets } = await importData(file);

            if (!transactions.length && !budgets.length) {
                throw new Error("Backup contains no data to import.");
            }

            const tasks = [];

            if (transactions.length > 0) {
                tasks.push({
                    name: "Transactions",
                    run: () =>
                        api.post("/transactions/import", {
                            transactions,
                        }),
                });
            }

            if (budgets.length > 0) {
                tasks.push({
                    name: "Budgets",
                    run: () =>
                        api.post("/budgets/import", {
                            budgets,
                        }),
                });
            }

            const results = await Promise.allSettled(
                tasks.map((task) => task.run())
            );

            const messages = [];

            for (let i = 0; i < results.length; i++) {
                const result = results[i];
                const task = tasks[i];

                if (result.status === "fulfilled") {
                    if (task.name === "Transactions") {
                        await refreshTransactions();

                        messages.push(
                            `${result.value.data.imported} transactions imported, ${result.value.data.skipped} skipped`
                        );
                    } else {
                        await refreshBudgets();

                        messages.push(
                            `${result.value.data.imported} budgets imported, ${result.value.data.skipped} skipped`
                        );
                    }
                } else {
                    messages.push(
                        `${task.name} failed: ${result.reason.response?.data?.message ||
                        result.reason.message
                        }`
                    );
                }
            }

            const hasFailure = results.some(
                (result) => result.status === "rejected"
            );

            if (hasFailure) {
                toast.error(messages.join(". "));
            } else {
                toast.success(messages.join(". "));
            }
        } catch (error) {
            toast.error(error.message || "Failed to import data.");
        } finally {
            e.target.value = "";
        }
    };

    return (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 sm:p-6">
            {/* Header */}
            <div className="flex items-start gap-3 mb-6">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-700">
                    <Database className="w-5 h-5 text-emerald-400" />
                </div>

                <div>
                    <h2 className="text-base sm:text-lg font-semibold text-white">
                        Data Management
                    </h2>

                    <p className="text-sm text-slate-400 mt-1">
                        Backup or restore your application data.
                    </p>
                </div>
            </div>

            <div className="space-y-5">
                {/* Export */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h3 className="text-white font-medium">
                            Export Data
                        </h3>

                        <p className="text-sm text-slate-400 mt-1">
                            Download your transactions and budgets as a backup.
                        </p>
                    </div>

                    <button
                        className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-white transition-colors hover:bg-indigo-700"
                        onClick={exportData}
                    >
                        <Download size={18} />
                        Export
                    </button>
                </div>

                <hr className="border-slate-700" />

                {/* Import */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h3 className="text-white font-medium">
                            Import Data
                        </h3>

                        <p className="text-sm text-slate-400 mt-1">
                            Restore your data from a previously exported backup.
                        </p>
                    </div>

                    <button
                        className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-slate-700 px-4 py-2 text-white transition-colors hover:bg-slate-600"
                        onClick={handleImportClick}
                    >
                        <Upload size={18} />
                        Import
                    </button>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".json,application/json"
                        hidden
                        onChange={handleSelectFile}
                    />
                </div>
            </div>
        </div>
    );
};

export default DataManagementCard;
