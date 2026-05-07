declare var $: any;

interface transactionInput {
  amount: number;
  description?: string;
  type: string;
  category: string;
}

interface statistics {
  totalIncome: number;
  totalExpense: number;
  totalBalance: number;
}

console.log("start here");
$(document).ready(function () {
  //add rules to table of expense tracker
  displaygetDetails();

  //function to clear the transaction form
  $("#clearBtn").on("click", function () {
    $("#inputTransactionForm")[0].reset();
  });

  //function to save the details of the form to list
  $("#addBtn").on("click", function (e: any) {
    e.preventDefault();
    let amount: Number = Number($("#inputAmount").val());
    console.log("at here ", typeof amount);
    let description = $("#inputDescription").val() as string;
    let category = $("#inputCategory").val() as string;
    let type = $("#inputType").val() as string;

    toAddTransactiontoList(Number(amount), description, category, type);
    //$("#listofTransactions").append("<li>" + amount + "</li>");

    $("#inputTransactionForm")[0].reset(); //clear the input after the transaction is added
  });

  //delete the whole expense tracker details
  $("#deleteExpenseTracker").on("click", function () {
    if (confirm("Do you want to delete the full expense tracker?")) {
      $.post("http://localhost:3000/clear");
      displaygetDetails();
      console.log("Deletion complete");
    } else {
      console.log("Delete whole expense tracker is been cancelled....");
    }
  });

  $("#filterSearch").on("keyup", function (this: any) {
    let searchValue = $(this).val().toLowerCase();
    if (searchValue != "") {
      console.log("here it is ", $(this).val().toLowerCase());
      $("#listofTransactions tr:not(:first)").each(function (this: any) {
        let rowText = $(this).text().toLowerCase();
        $(this).toggle(rowText.includes(searchValue));
      });
    }
  });
});

//to delete individual transactions
$(document).on(
  "click",
  "button[id^=deletetransaction]",
  function (this: HTMLButtonElement) {
    let index = this.id.replace("deletetransaction", "");
    console.log(index);
    $.ajax({
      url: `http://localhost:3000/delete/${index}`,
      type: "POST",
      success: function () {
        console.log("Deleted");
        displaygetDetails();
      },
      error: function (err: any) {
        console.log("Delete failed", err);
      },
    });
  },
);

$(document).on(
  "click",
  "button[id^=edittransaction]",
  function (this: HTMLButtonElement) {
    let index = this.id.replace("edittransaction", "");
    let row = $(this).closest("tr");
    $("#editAmount").val(row.find("td:eq(0)").text());
    $("#editDescription").val(row.find("td:eq(1)").text());
    $("#editCategory").val(row.find("td:eq(2)").text());
    $("#editType").val(row.find("td:eq(3)").text());

    $("#editModal").show();

    $("#closeModal").on("click", function () {
      $("#editModal").hide();
      displaygetDetails();
    });

    $("#saveEdit").on("click", function () {
      console.log("enetering here to save model", $("#editAmount").val());
      $.post(
        "http://localhost:3000/edit",
        {
          _id: index,
          amount: $("#editAmount").val(),
          description: $("#editDescription").val(),
          category: $("#editCategory").val(),
          type: $("#editType").val(),
        },
        function (response: any) {
          console.log("Response for edit funciton from server is ", response);
          displaygetDetails();
        },
      );
    });
  },
);

//to add table header to the expense tracker
function toAddTransactionTableHeader() {
  let headerArray = ["AMOUNT", "DESCRIPTION", "CATEGORY", "TYPE"];
  let header = "<tr>";

  headerArray.forEach((element) => {
    header = header + "<th>" + element + "</th>";
  });
  header = header + "</tr>";
  $("#listofTransactions").html(header);
  $("#listofTransactions table,th,td").css("border", "1px solid black");
  $("#deleteExpenseTracker").hide();
  calculateStatistics();
}

//to display the details
function displaygetDetails() {
  toAddTransactionTableHeader();
  $.get("http://localhost:3000/all", function (response: any) {
    let record = "";
    for (let i = 0; i < response.length; i++) {
      record += "<tr>";
      record = record + "<td>" + response[i].amount + "</td>";
      record = record + "<td>" + response[i].description + "</td>";
      record = record + "<td>" + response[i].category + "</td>";
      record = record + "<td>" + response[i].type + "</td>";
      record =
        record +
        "<td><button id='edittransaction" +
        response[i]._id +
        "'>Edit</button></td>";
      record =
        record +
        "<td><button id='deletetransaction" +
        response[i]._id +
        "'>Delete</button></td>";
      record += "</tr>";
    }
    console.log("record to add to table: ", record);
    if (record != "") $("#deleteExpenseTracker").show();
    $("#listofTransactions").append(record);
    calculateStatistics();
  });
}

//to add the transaction to the list
function toAddTransactiontoList(
  amount: number,
  description: string,
  category: string,
  type: string,
) {
  console.log("check here 2", typeof amount);
  $.post("http://localhost:3000/add", {
    amount,
    description,
    category,
    type,
  });
  displaygetDetails();
}

//to calculate statistics on the expense tracker
function calculateStatistics() {
  $.get("http://localhost:3000/all", function (response: any) {
    let staticVariable = response.reduce(
      (acc: statistics, val: transactionInput) => {
        ((acc.totalIncome += val.type == "Income" ? Number(val.amount) : 0),
          (acc.totalExpense += val.type == "Expense" ? Number(val.amount) : 0),
          (acc.totalBalance = acc.totalIncome - acc.totalExpense));
        return acc;
      },
      { totalIncome: 0, totalExpense: 0, totalBalance: 0 },
    );
    $("#totalIncome").text("Total Income : " + staticVariable.totalIncome);
    $("#totalExpense").text("Total Expenses : " + staticVariable.totalExpense);
    $("#totalBalance").text("Total Balance : " + staticVariable.totalBalance);
  });
}
