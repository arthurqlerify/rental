Feature: Get Renovation Cost Summary

  Scenario: Given renovation cases over budget with work still open, over budget with all work finished, within budget, exactly 10% over, without an estimate and without costs, When the PropertyMgr views the rental overview, Then it shows how many renovation cases are over budget.
    Given renovation cases over budget with work still open, over budget with all work finished, within budget, exactly 10% over, without an estimate and without costs
    When the PropertyMgr views the rental overview
    Then it shows how many renovation cases are over budget
