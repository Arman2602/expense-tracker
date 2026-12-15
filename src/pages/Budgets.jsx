
import BudgetHeader from "../components/Budgets/BudgetHeader";
import BudgetList from "../components/Budgets/BudgetList";
import SummaryCards from "../components/Budgets/SummaryCards";
import BudgetModal from "../components/Budgets/BudgetModal";
import BudgetForm from "../components/Budgets/BudgetForm";

const Budget = () => {
    return (
        <div className="space-y-6">
            <BudgetHeader />

            <BudgetModal title="Add Budget">
                <BudgetForm />
            </BudgetModal>

            <SummaryCards />
            <BudgetList />
        </div>
    );
};

export default Budget;
