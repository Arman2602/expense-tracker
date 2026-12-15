
import {
    createContext,
    useContext,
    useEffect,
    useReducer,
    useState,
} from "react";

import { budgetReducer, initialBudgetState } from "../reducers/budgetReducer";
import api from "../services/api";
import { useAuth } from "./AuthContext";

export const BudgetContext = createContext();

const formatBudget = (budget) => ({
    ...budget,
    id: budget._id,
    budgetAmount: budget.amount,
});

export function BudgetProvider({ children }) {
    const { token } = useAuth();

    const [isOpen, setIsOpen] = useState(false);
    const [editingBudget, setEditingBudget] = useState(null);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const [state, dispatch] = useReducer(
        budgetReducer,
        initialBudgetState
    );


const refreshBudgets = async () => {
    const response = await api.get("/budgets");

    const budgets = response.data.budgets.map(formatBudget);

    dispatch({
        type: "SET_BUDGETS",
        payload: budgets,
    });

    return budgets;
};


    // Fetch budgets
    useEffect(() => {
        let isActive = true;

        const fetchBudgets = async () => {
            if (!token) {
                dispatch({ type: "CLEAR_BUDGETS" });
                setIsLoading(false);
                setError(null);
                return;
            }

            try {
                setIsLoading(true);
                setError(null);

                const response = await api.get("/budgets");

                if (isActive) {
                    const budgets = response.data.budgets.map(formatBudget);

                    dispatch({
                        type: "SET_BUDGETS",
                        payload: budgets,
                    });
                }
            } catch (error) {
                if (isActive) {
                    setError(
                        error.response?.data?.message ||
                        "Failed to fetch budgets"
                    );
                }
            } finally {
                if (isActive) {
                    setIsLoading(false);
                }
            }
        };

        fetchBudgets();

        return () => {
            isActive = false;
        };
    }, [token]);

    // Add budget
    const addBudgets = async (budgetData) => {
        const payload = {
            category: budgetData.category,
            amount: Number(budgetData.budgetAmount),
            month: Number(budgetData.month),
            year: Number(budgetData.year),
        };

        const response = await api.post("/budgets", payload);

        const newBudget = formatBudget(response.data.budget);

        dispatch({
            type: "ADD_BUDGET",
            payload: newBudget,
        });

        return response.data;
    };

    // Update budget
    const updateBudget = async (updatedBudget) => {
        const { id } = updatedBudget;

        const payload = {
            category: updatedBudget.category,
            amount: Number(updatedBudget.budgetAmount),
            month: Number(updatedBudget.month),
            year: Number(updatedBudget.year),
        };

        const response = await api.patch(
            `/budgets/${id}`,
            payload
        );

        const budget = formatBudget(response.data.budget);

        dispatch({
            type: "UPDATE_BUDGET",
            payload: budget,
        });

        return response.data;
    };

    // Delete budget
    const deleteBudget = async (id) => {
        const response = await api.delete(`/budgets/${id}`);

        dispatch({
            type: "DELETE_BUDGET",
            payload: id,
        });

        return response.data;
    };

    const openModal = () => setIsOpen(true);
    const onClose = () => setIsOpen(false);

    const startEditing = (budget) => {
        openModal();
        setEditingBudget(budget);
    };

    const stopEditing = () => {
        setEditingBudget(null);
    };

    const value = {
        budgets: state.budgets,

        addBudgets,
        updateBudget,
        deleteBudget,

        openModal,
        onClose,
        isOpen,

        startEditing,
        stopEditing,
        editingBudget,

        isLoading,
        error,

        dispatch,
        refreshBudgets
    };

    return (
        <BudgetContext.Provider value={value}>
            {children}
        </BudgetContext.Provider>
    );
}

export const useBudgets = () => useContext(BudgetContext);

export default BudgetContext;
