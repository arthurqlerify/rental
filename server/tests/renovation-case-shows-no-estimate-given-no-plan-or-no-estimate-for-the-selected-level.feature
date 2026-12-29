Feature: Renovation Case Budget

  Scenario: Given renovation cases without a plan, with no renovation chosen, or without an estimate for the selected level, When the PropertyMgr views the renovation cases, Then they show no estimate and no difference, and none is marked as over budget.
    Given renovation cases without a plan, with no renovation chosen, or without an estimate for the selected level
    When the PropertyMgr views the renovation cases
    Then they show no estimate and no difference, and none is marked as over budget
