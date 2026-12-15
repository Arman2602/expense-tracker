
import { useEffect, useState } from "react";
import { categories } from "../../data/categories";
import { useBudgets } from "../../hooks/useBudget";

const months = [
    { name: "January", value: 1 },
    { name: "February", value: 2 },
    { name: "March", value: 3 },
    { name: "April", value: 4 },
    { name: "May", value: 5 },
    { name: "June", value: 6 },
    { name: "July", value: 7 },
    { name: "August", value: 8 },
    { name: "September", value: 9 },
    { name: "October", value: 10 },
    { name: "November", value: 11 },
    { name: "December", value: 12 },
];

const currentYear = new Date().getFullYear();

const years = [
    currentYear,
    currentYear + 1,
];

const inputClasses =
    "w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none transition-all placeholder:text-zinc-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

const BudgetForm = ({
    initialData,
    onSubmit,
}) => {
    const [formData, setFormData] = useState(
        initialData || {
            category: "",
            budgetAmount: "",
            month: "",
            year: currentYear,
        }
    );

    const {
        onClose,
        editingBudget,
        updateBudget,
        stopEditing,
        addBudgets
    } = useBudgets();

    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        setErrors((prev) => ({
            ...prev,
            [name]: "",
        }));
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.category) {
            newErrors.category = "Please select a category.";
        }

        if (!formData.month) {
            newErrors.month = "Please select a month.";
        }

        if (Number(formData.budgetAmount) <= 0) {
            newErrors.budgetAmount =
                "Budget amount must be greater than 0.";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        try {
            setFormError("");

            if (editingBudget) {
                await updateBudget(formData);
                stopEditing();
            } else {
                await addBudgets(formData);
            }

            onClose();
        } catch (error) {
            setFormError(
                error.response?.data?.message ||
                "Something went wrong. Please try again."
            );
        }
    };

    useEffect(() => {
        if (editingBudget) {
            setFormData({
                ...editingBudget,
                category: editingBudget.category,
            });
        } else if (initialData) {
            setFormData(initialData);
        }
    }, [editingBudget, initialData]);

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-6"
        >
            {/* Category */}
            <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Category
                </label>

                <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className={inputClasses}
                >
                    <option value="">Select Category</option>

                    {categories
                        .filter((category) => category.type === "expense")
                        .map((category) => (
                            <option
                                key={category.id}
                                value={category.name}
                            >
                                {category.name}
                            </option>
                        ))}
                </select>

                {errors.category && (
                    <p className="mt-2 text-sm text-red-400">
                        {errors.category}
                    </p>
                )}
            </div>

            {/* Budget Amount */}
            <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Budget Amount
                </label>

                <input
                    type="number"
                    name="budgetAmount"
                    placeholder="Enter Budget Amount"
                    value={formData.budgetAmount}
                    onChange={handleChange}
                    className={inputClasses}
                />

                {errors.budgetAmount && (
                    <p className="mt-2 text-sm text-red-400">
                        {errors.budgetAmount}
                    </p>
                )}
            </div>

            {/* Month & Year */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label className="mb-2 block text-sm font-medium text-zinc-300">
                        Month
                    </label>

                    <select
                        name="month"
                        value={formData.month}
                        onChange={handleChange}
                        className={inputClasses}
                    >
                        <option value="">Select Month</option>

                        {months.map((month) => (
                            <option
                                key={month.value}
                                value={month.value}
                            >
                                {month.name}
                            </option>
                        ))}
                    </select>

                    {errors.month && (
                        <p className="mt-2 text-sm text-red-400">
                            {errors.month}
                        </p>
                    )}
                </div>

                <div>
                    <label className="mb-2 block text-sm font-medium text-zinc-300">
                        Year
                    </label>

                    <select
                        name="year"
                        value={formData.year}
                        onChange={handleChange}
                        className={inputClasses}
                    >
                        {years.map((year) => (
                            <option
                                key={year}
                                value={year}
                            >
                                {year}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Form Error */}
            {formError && (
                <p className="mt-2 text-sm text-red-400">
                    {formError}
                </p>
            )}

            <br />

            {/* Footer */}
            <div className="flex justify-end gap-3 pt-4">
                <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-zinc-700 px-5 py-2.5 text-zinc-300 transition-all hover:bg-zinc-800 hover:text-white"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    className="rounded-xl bg-blue-600 px-5 py-2.5 font-medium text-white transition-all hover:bg-blue-700"
                >
                    Save Budget
                </button>
            </div>
        </form>
    );
};

export default BudgetForm;
