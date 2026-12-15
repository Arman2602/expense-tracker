import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";

import { transactionReducer } from "../reducers/transactionReducer";
import categories from "../data/categories";
import api from "../services/api";
import { useAuth } from "./AuthContext";

const TransactionContext = createContext();

const initialState = {
  transactions: [],
  categories: categories,
};

// Convert MongoDB _id into frontend id
const formatTransaction = (transaction) => {
  const matchedCategory = categories.find(
    (category) => category.name === transaction.category
  );

  return {
    ...transaction,
    id: transaction._id,
    categoryId: matchedCategory?.id,
  };
};
export const TransactionProvider = ({ children }) => {
  const { token } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [state, dispatch] = useReducer(
    transactionReducer,
    initialState
  );

  const openTransactionModal = () => setIsOpen(true);
  const closeTransactionModal = () => setIsOpen(false);

  const startEditing = (transaction) => {
    openTransactionModal();
    setEditingTransaction(transaction);
  };

  const stopEditing = () => {
    setEditingTransaction(null);
  };



  const refreshTransactions = async () => {
    const firstResponse = await api.get("/transactions", {
      params: { page: 1, limit: 100 },
    });

    const allTransactions = [
      ...firstResponse.data.transactions,
    ];

    const totalPages = firstResponse.data.pagination.total_pages;

    if (totalPages > 1) {
      const remainingPages = await Promise.all(
        Array.from(
          { length: totalPages - 1 },
          (_, index) =>
            api.get("/transactions", {
              params: {
                page: index + 2,
                limit: 100,
              },
            })
        )
      );

      remainingPages.forEach((response) => {
        allTransactions.push(...response.data.transactions);
      });
    }

    const transactions = allTransactions.map(formatTransaction);

    dispatch({
      type: "SET_TRANSACTIONS",
      payload: transactions,
    });

    return transactions;
  };



  useEffect(() => {
    let isActive = true;

    const fetchTransactions = async () => {
      if (!token) {
        dispatch({ type: "CLEAR_TRANSACTIONS" });
        setIsLoading(false);
        setError(null);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        const firstResponse = await api.get("/transactions", {
          params: { page: 1, limit: 100 },
        });

        const allTransactions = [
          ...firstResponse.data.transactions,
        ];

        const totalPages = firstResponse.data.pagination.total_pages;

        if (totalPages > 1) {
          const remainingPages = await Promise.all(
            Array.from(
              { length: totalPages - 1 },
              (_, index) =>
                api.get("/transactions", {
                  params: {
                    page: index + 2,
                    limit: 100,
                  },
                })
            )
          );

          remainingPages.forEach((response) => {
            allTransactions.push(...response.data.transactions);
          });
        }

        if (isActive) {
          dispatch({
            type: "SET_TRANSACTIONS",
            payload: allTransactions.map(formatTransaction),
          });
        }
      } catch (error) {
        if (isActive) {
          setError(
            error.response?.data?.message ||
            "Failed to fetch transactions"
          );
        }
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    fetchTransactions();

    return () => {
      isActive = false;
    };
  }, [token]);


  // Add Transaction
  const addTransaction = async (transaction) => {
    const { id, _id, ...payload } = transaction;

    const response = await api.post("/transactions", payload);

    const newTransaction = formatTransaction(
      response.data.transaction
    );

    dispatch({
      type: "ADD_TRANSACTION",
      payload: newTransaction,
    });

    return response.data;
  };

  // Update Transaction
  const updateTransaction = async (updatedTransaction) => {
    const { id, _id, ...payload } = updatedTransaction;

    const response = await api.patch(
      `/transactions/${id}`,
      payload
    );

    const transaction = formatTransaction(
      response.data.transaction
    );

    dispatch({
      type: "UPDATE_TRANSACTION",
      payload: transaction,
    });

    return response.data;
  };

  // Delete Transaction
  const deleteTransaction = async (id) => {
    const response = await api.delete(`/transactions/${id}`);
    dispatch({
      type: "DELETE_TRANSACTION",
      payload: id,
    });

    return response.data;
  };

  // Total Income
  const totalIncome = useMemo(() => {
    return state.transactions
      .filter((transaction) => transaction.type === "income")
      .reduce(
        (total, transaction) => total + Number(transaction.amount),
        0
      );
  }, [state.transactions]);

  // Total Expense
  const totalExpense = useMemo(() => {
    return state.transactions
      .filter((transaction) => transaction.type === "expense")
      .reduce(
        (total, transaction) => total + Number(transaction.amount),
        0
      );
  }, [state.transactions]);

  // Balance
  const balance = totalIncome - totalExpense;

  const value = {
    transactions: state.transactions,
    categories: state.categories,

    addTransaction,
    updateTransaction,
    deleteTransaction,

    totalIncome,
    totalExpense,
    balance,

    startEditing,
    stopEditing,
    editingTransaction,

    openTransactionModal,
    closeTransactionModal,
    isOpen,

    isLoading,
    error,

    dispatch,
    refreshTransactions
  };

  return (
    <TransactionContext.Provider value={value}>
      {children}
    </TransactionContext.Provider>
  );
};

export const useTransactions = () => useContext(TransactionContext);

export default TransactionContext;