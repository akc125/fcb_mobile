import React, { useEffect, useState } from "react";
import { collection, addDoc, getDocs } from "firebase/firestore";
import { firestore } from "../firebaseConfig";
import "./Expense.css";

function Expense() {
  // Single state object for form inputs
  let dt = new Date().toISOString().split("T")[0];
  const [formData, setFormData] = useState({
    amount: "",
    date: dt,
    description: "",
  });

  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [finalExpenses, setFinalExpense] = useState([]);
  const [categoryName, setCategoryName] = useState();
  const [monthExpense, setMonthExpense] = useState([]);
  const [expTotal, setExpTotal] = useState("Category");
  const [incomeTotal, setIncomeTotal] = useState();

  async function getIncome() {
    const currentDate = new Date(); // <-- You forgot to define this
    let defaultMonth = currentDate.toISOString().substring(5, 7);
    let year = currentDate.getFullYear();

    const querySnapshot = await getDocs(collection(firestore, "incomes"));
    const incomeData = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    let thisMonthIncome = incomeData.filter((f) => {
      // Check if f.day is a valid string
      return (
        typeof f.day === "string" &&
        f.day.substring(5, 7) === defaultMonth &&
        f.day.substring(0, 4) == year
      );
    });

    let incomeTotal = thisMonthIncome.reduce((sum, val) => sum + val.amount, 0);
    setIncomeTotal(incomeTotal);
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  let userId = "lPo2ZP2XiChyOJ51GjILjeUcCnh1";
  const fetchData = async () => {
    const querySnapshot = await getDocs(collection(firestore, "expense"));
    const expensesData = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    let expense = JSON.parse(JSON.stringify(expensesData)).filter((f) => {
      return f.userId == userId;
    });
    setExpenses(expense);
  };

  function addCategoryData(val) {
    setCategoryName(val);
  }
  const fetchCategories = async () => {
    const querySnapshot = await getDocs(collection(firestore, "categories"));
    const categoryData = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    let categories = JSON.parse(JSON.stringify(categoryData)).filter((f) => {
      return f.userId == userId;
    });
    setCategories(categories);
    fetchData();
  };
  const currentDate = new Date();
  let month = currentDate.toLocaleString("en-US", { month: "long" });
  let year = currentDate.getFullYear();
  let defaultDate = currentDate.toISOString().substring(5, 7);
  function calculateExpense() {
    const currentMonth = Number(defaultDate);
    const currentYear = String(year);
    const monthExpenses = expenses.filter((f) => {
      const monthMatch = Number(f.day?.substring(5, 7)) === currentMonth;
      const yearMatch = f.day?.substring(0, 4) === currentYear;
      return monthMatch && yearMatch;
    });
    let monthExpByCatId = monthExpenses.filter(
      (f) => f.catId == categoryName?.catId
    );
    setMonthExpense(monthExpByCatId);
    console.log("setMonthExpense", monthExpByCatId);
    const expenseTotalsMap = new Map();

    for (const cat of categories) {
      expenseTotalsMap.set(cat.id, {
        catId: cat.id,
        name: cat.name,
        expense: 0,
      });
    }

    for (const exp of monthExpenses) {
      const existing = expenseTotalsMap.get(exp.catId);
      if (existing) {
        existing.expense += exp.expense;
      }
    }

    // Create a sorted array
    const finalExpense = Array.from(expenseTotalsMap.values()).sort(
      (a, b) => b.expense - a.expense
    );

    setFinalExpense(finalExpense);

    // Total
    const total = finalExpense.reduce((sum, e) => sum + e.expense, 0);
    setExpTotal(total);
  }

  const addExpense = async () => {
    const { amount, date, description } = formData;
    let dt = new Date().toISOString().split("T")[0];
    try {
      await addDoc(collection(firestore, "expense"), {
        description: description,
        expense: Number(amount),
        catId: categoryName.catId,
        day: date,
        userId: userId,
        name: categoryName.name,
      });
      setFormData({ amount: "", date: dt, description: "" });
      fetchData(); // Refresh list
    } catch (error) {
      console.error("Error adding expense:", error);
    }
  };
  useEffect(() => {
    fetchCategories();
    getIncome();
  }, []);
  useEffect(() => {
    if (expenses.length > 0) {
      calculateExpense();
    }
  }, [expenses, categoryName]);
  return (
    <div>
      <div className="hd">
        <div className="d1">
          {categoryName && (
            <h5 style={{ color: "white" }}>{categoryName.name}</h5>
          )}
          {!categoryName && <h5 style={{ color: "white" }}>Category</h5>}
          <input
            type="number"
            name="amount"
            placeholder="Amount"
            value={formData.amount}
            onChange={handleChange}
          />
          <input
            type="date"
            name="date"
            style={{ width: "165px" }}
            placeholder="Date"
            defaultValue={dt}
            value={formData.date}
            onChange={handleChange}
          />
          <input
            type="text"
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleChange}
          />
          <br />
          <button className="ADBT" onClick={addExpense}>
            ADD
          </button>
        </div>
        <div className="d2">
          <span>Total Exp</span>
          <span>{expTotal}</span>
          <br></br>
          <span>Total Income</span>
          <span>{incomeTotal || 0}</span>
          <br></br>
          <span>Balance</span>
          <span>{incomeTotal - expTotal || 0}</span>

          <br />
        </div>
      </div>

      <div className="bd">
        <h4>Expenses List</h4>
        {finalExpenses.map((p) => {
          return (
            <>
              <div className="p1">
                <div className="c1">
                  {" "}
                  <span
                    onClick={() => {
                      addCategoryData(p);
                    }}
                  >
                    {p.name}
                  </span>
                </div>
                <div className="c2">
                  {" "}
                  <hr
                    className="ln"
                    onClick={() => {
                      addCategoryData(p);
                    }}
                  ></hr>
                </div>
                <div className="c3">
                  {" "}
                  <span
                    onClick={() => {
                      addCategoryData(p);
                    }}
                    style={{}}
                  >
                    {p.expense}
                  </span>
                </div>
              </div>

              {categoryName?.catId == p?.catId && (
                <div
                  className="indv"
                  onClick={() =>
                    addCategoryData({
                      name: "",
                      expense: 0,
                      catId: null,
                    })
                  }
                >
                  <>
                    <table>
                      <thead>
                        <th>date</th>
                        <th>expense</th>
                        <th>description</th>
                      </thead>
                      {monthExpense.map((p) => {
                        return (
                          <tbody>
                            <td>{p.day}</td>
                            <td> {p.expense}</td>
                            <td> {p.description}</td>
                          </tbody>
                        );
                      })}
                    </table>
                  </>
                </div>
              )}
            </>
          );
        })}
        <p className="al">Total :</p>
        <p className="exp">{expTotal}</p>
      </div>
    </div>
  );
}

export default Expense;
